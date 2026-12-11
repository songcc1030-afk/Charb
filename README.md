# CharB本島

四人交換日記的島嶼小遊戲。主角是黑魔女小鳥，點島上的建築就能打開交換日記、時光膠囊、聚會倒數和基金帳本。可以安裝到手機主畫面，像 App 一樣使用（PWA）。

## 第一次設定（島主做一次就好）

### 1. 開啟 GitHub Pages
Repo 的 **Settings → Pages → Build and deployment**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
幾分鐘後網址會是：`https://songcc1030-afk.github.io/Charb/`

### 2. 建立 Firebase（免費）
1. 到 https://console.firebase.google.com 建立新專案（Google Analytics 可以關掉）。
2. **Build → Authentication → 開始使用 → Sign-in method**：啟用 **Google**。
3. **Authentication → Settings → 授權網域**：新增 `songcc1030-afk.github.io`。
4. **Build → Firestore Database → 建立資料庫**：選離台灣近的地區（例如 `asia-east1`），用「正式版模式」。
5. **Firestore → 規則**：貼上本 repo 的 `firestore.rules`，把四個 `memberX@gmail.com` 換成你們四人的 Gmail，按「發布」。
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
