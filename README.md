# CharB本島

四人交換日記的島嶼小遊戲。主角是黑魔女小鳥，點島上的建築就能打開對應功能。可以安裝到手機主畫面，像 App 一樣使用（PWA）。

| 建築 | 功能 |
|---|---|
| 交換日記樹屋 | 四人輪流寫日記，每篇可放最多 4 張照片 |
| 回憶金庫 | 收藏過往的「回憶照片」與「成果」，依年份排列；每天第一次打開 App 會跳出一張回憶照片（優先跳「那年今日」） |
| 聚會小屋 | 提候選日期、大家投「我可以」，選定後自動開始倒數 |
| 時光塔 | 時光膠囊，到開封日才讀得到內容 |
| 小魔女的家 | 四人一起養的小魔女：每天限次數餵食、摸摸、洗澡、互動和玩小遊戲，親密度最高 500 會長大；心情跟著真實天氣變化；會依照日記和回憶自言自語，還會寫自己的日記 |
| 星空觀測台 | 今晚真實的月相、本月星座、下一場流星雨；每個人可以點亮一顆許願星，晚上會出現在島的夜空 |
| 郵局燈塔 | 寫信給指定的人、選拆信日和郵票；拆信日前內容鎖在伺服器裡，到了那天收件人的燈塔會亮紅點 |

小魔女的心情會參考她所在城市的即時天氣，來源是免費的 [Open-Meteo](https://open-meteo.com/)，不需要帳號或金鑰，只會送出城市的經緯度。

照片會先在手機上壓縮（約 1280px、200KB 以內）再存進 Firestore，不需要 Firebase Storage，免費方案就能用（約可存數千張）。

## 第一次設定（島主做一次就好）

### 1. 開啟 GitHub Pages
Repo 的 **Settings → Pages → Build and deployment**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
幾分鐘後網址會是：`https://songcc1030-afk.github.io/Charb/`

### 2. 建立 Firebase（免費）
1. 到 https://console.firebase.google.com 建立新專案（Google Analytics 可以關掉）。
2. **Build → Authentication → 開始使用 → Sign-in method**：啟用 **Google**。
3. **Authentication → Settings → 授權網域**：新增 `songcc1030-afk.github.io`。
4. **Build → Firestore Database → 建立資料庫**：選離台灣近的地區（例如 `asia-east1`），用「正式版模式」。
5. **Firestore → 規則**：貼上本 repo 的 `firestore.rules`，把 `you@gmail.com` 換成你的 Gmail，按「發布」。之後要加朋友，就在名單加一行他們的 Gmail 再發布。
   *這個 repo 是公開的，真正的 email 只填在主控台，不要 commit 回來。*
6. **專案設定（齒輪）→ 一般 → 你的應用程式 → 新增網頁應用程式（</>）**，複製 `firebaseConfig`，貼進 `config.js` 的 `window.CHARB_FIREBASE = {...}`。這段設定本來就是公開的，不是密碼。

### 3. 分享到 LINE 群組
貼這個連結（結尾的參數會讓 LINE 用手機瀏覽器打開，Google 登入才不會被擋）：

```
https://songcc1030-afk.github.io/Charb/?openExternalBrowser=1
```

## 安裝到手機
- **iPhone**：用 Safari 打開 → 分享 → 加入主畫面
- **Android**：用 Chrome 打開 → 右上角 ⋮ → 安裝應用程式

## 安全性
- 資料存在你們自己的 Firebase 專案，只有規則裡的四個 Google 帳號能讀寫；沒在名單上的人連讀都讀不到。
- 時光膠囊的內容另外存放，伺服器在開封日之前不會給任何人讀取，連成員也一樣。
- 島主可以在 Firebase 主控台隨時匯出或刪除所有資料。

## 檔案
| 檔案 | 用途 |
|---|---|
| `index.html` | 島嶼、主角與所有功能 |
| `config.js` | Firebase 設定（保持 `null` 就是本機模式） |
| `firestore.rules` | 資料庫存取規則（成員名單在這裡設定） |
| `manifest.webmanifest`、`sw.js`、`icon-*.png` | 讓網頁可以安裝成 App |

Claude 上的共享版本：https://claude.ai/artifact/3mYBMJcDefjnJy9u6PM68c

## 手機通知（新日記、新回憶、信件、小魔女的日記……）

由 GitHub Actions 每 10 分鐘檢查一次 Firestore，有新內容就用 Firebase Cloud Messaging 推播（免費，不需要升級 Blaze）。

島主只要設定一次：
1. Firebase 主控台 → 專案設定 → **Cloud Messaging** → 「網路設定」的 **網路推播憑證** → **產生金鑰組**，把那串公開金鑰貼到 `config.js` 的 `window.CHARB_VAPID`。
2. Firebase 主控台 → 專案設定 → **服務帳戶** → **產生新的私密金鑰**，下載 JSON。
3. GitHub 這個 repo → Settings → Secrets and variables → Actions → **New repository secret**，名稱 `FIREBASE_SERVICE_ACCOUNT`，內容貼上整個 JSON。（這把是真正的鑰匙，只放在 Secret，**不要** commit。）
4. GitHub → Actions → 「手機通知」→ **Run workflow**，會送一則測試通知。

每個人：
- Android：用 Chrome 打開（或安裝成 App），點右下角小魔女 → 「開啟手機通知」→ 允許。
- iPhone（iOS 16.4 以上）：先用 Safari「加入主畫面」，從主畫面圖示打開，再點右下角小魔女 → 「開啟手機通知」→ 允許。

備註：GitHub 的排程有時會晚幾分鐘；repo 連續 60 天沒有任何更新時，GitHub 會自動暫停排程，到 Actions 頁面按一下重新啟用即可。
