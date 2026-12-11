// Firebase 設定：在 Firebase 主控台「專案設定 → 一般 → 你的應用程式（網頁）」複製 firebaseConfig，貼在下面。
// 這段設定本來就是公開的，不是密碼；真正擋住外人的是 firestore.rules 裡的成員名單。
// 保持 null 時，網頁會用「本機模式」（資料只存在這台手機）。
window.CHARB_FIREBASE = null;
/* 範例：
window.CHARB_FIREBASE = {
  apiKey: "…",
  authDomain: "你的專案.firebaseapp.com",
  projectId: "你的專案",
  storageBucket: "你的專案.appspot.com",
  messagingSenderId: "…",
  appId: "…"
};
*/
