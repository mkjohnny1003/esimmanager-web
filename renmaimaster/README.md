# 人脈大師

Card Master（人脈大師）iPhone 名片管理 App 的官方網站。提供繁體中文、英文、日文、韓文的產品介紹、使用支援與隱私政策頁面。

## 2026 雙 12 限時特價

- App Store Connect 的永久解鎖 IAP `6809886821` 已設定 2026-12-08 起暫時降價，結束日期選 2026-12-13，之後自動回復原價。美國 US$5→US$1；Apple 預覽的台灣 NT$150→NT$30、日本 ¥800→¥150、韓國 ₩7,700→₩1,100。此為 iOS 內購，App 免費下載；實際交易價以 Apple 購買確認畫面為準。
- `assets/renmai-double12.js` 在 2026-12-13 00:00（台灣時間）撤下活動橫幅、推薦卡及優惠顯示並還原原價；`assets/renmai-double12.css` 提供獨立樣式。Apple 各商店價格生效時間可能不同，因此頁面保留購買畫面價格提醒。
- 四語首頁與 eSIMManager、我的血壓、MenuLens、Gaboon Viper、Wild Showdown 的中文推薦區均已載入活動腳本。活動結束不須再部署才能撤下，但之後可清理靜態載入標記。
- 驗證：`node --test tests/renmai-double12.test.cjs tests/bpcare-celebration.test.cjs`。

## iOS 1.6／iPhone Duo 正式上架

- 四語首頁（`index.html`、`en/`、`ja/`、`ko/`）已加入 iPhone Duo 專區與對應的模擬器實際畫面；圖片位於 `assets/duo-inner-*.webp`，展示資料為虛構名片。
- 2026-11-03 已核對 Apple 公開商店資料為 1.6；四語首屏、標題／分享摘要、頁尾與支援頁均宣告 iPhone Duo 支援，並清除過期的韓國商店等待文案。
- 正式頁面：`https://getesimmanager.com/renmaimaster/`，英文／日文／韓文分別位於 `en/`、`ja/`、`ko/`。
