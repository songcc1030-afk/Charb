// Firebase 網頁設定（這段本來就是公開的，不是密碼；真正擋住外人的是 Firestore 規則裡的成員名單）。
// 改回 null 就會變成本機模式。
window.CHARB_FIREBASE = {
  apiKey: "AIzaSyD_gNKiPDUtkmIOIcy0bMwvojIr5ASce2Q",
  authDomain: "charbbb-ec24b.firebaseapp.com",
  projectId: "charbbb-ec24b",
  storageBucket: "charbbb-ec24b.firebasestorage.app",
  messagingSenderId: "193777193820",
  appId: "1:193777193820:web:12955340c279f6d9a42799"
};
// 手機通知用的 Web Push 公開金鑰（Firebase 主控台 → 專案設定 → Cloud Messaging → 網路推播憑證 → 產生金鑰組）。
// 這把也是公開的，不是密碼。留空就不會出現「開啟手機通知」。
window.CHARB_VAPID = 'BIDpq2kaYTtiWIGROsMNJE5_K6YCZt5xApG7GcCHMOx86nnG-4ovA-EO5rhMByKxSG1skev8-3zdPG71IP5qb4o';
