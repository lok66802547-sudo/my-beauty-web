# EC Beauty 護膚品展廳獨立部署

狀態：搬站候選，未取代正式網站；中國內地連線尚未驗證。

## 基準

- 原網站：`https://ec-beauty-new.vercel.app/skincare`
- 本次起點：`bdf2252f1cf1aad5fe9bcb4f493497dc7086439e`
- 只發佈護膚品展廳，沒有公司其他產品線、員工頁面、付款頁面、後端 API 或私有資源。
- 產品程式、拉桿、圖片分級、開場及音訊程式維持原始 bytes。
- 自行提供 Imprima、Viaoda Libre 字體及 OFL 授權，移除訪客對 Google Fonts 的依賴。

## 免費候選部署

Netlify Free 官方允許商業用途，按現行方案限額使用，提供 `*.netlify.app` 子域名。
這是候選測試入口，不代表已獲保證中國內地可達，也不是自有品牌域名。

在 Netlify 匯入此 repository 的遷移分支，使用根目錄 `netlify.toml`：

- Base directory：`deployment/skincare-site`
- Build command：`npm run build`
- Publish directory：`deployment/skincare-site/dist`（相對 base 顯示時為 `dist`）
- Node.js：22
- 不選付費計劃，不開自動增購，不加 Agent、資料庫或新 AI 服務。

本地產生相同輸出：`node deployment/build-skincare.mjs`。
`deployment/skincare-site/build-manifest.json` 記錄被選取檔案及 SHA256；不得將整個 repository 根目錄設成 publish directory。

## 驗收與切換

1. 先檢查 `/`、`/skincare`、`/skincare/`，確認兩系列、兩條拉桿、產品介紹、圖集、粵語／國語及背景音樂正常。
2. 確認正常瀏覽不提早下載高清圖；核對手機與電腦版。
3. 由內地電信、聯通、移動的真實網絡測試，記錄地區、時間、運營商、首屏及音訊／圖片可達情況。沒有證據時標示未測。
4. 若免費網址未達要求，停留在候選階段，另行評估自有域名及可用部署；不得把雲端或香港 VPN 測試稱為內地實測。
5. 保留原 Vercel 正式網站與 QR 指向；未確認新入口及原 QR 的安排前，不刪舊站、不改舊站 redirect、不重印 QR。

## 官方依據（2026-11-30 查閱）

- https://www.netlify.com/platform/ （免費方案商用）
- https://www.netlify.com/pricing/ （現行用量限制）
- https://docs.netlify.com/manage/domains/domains-fundamentals/understand-domains/
- https://pages.edgeone.ai/document/domain-overview （平台預設網址內地限制）
- https://docs.cloudbase.net/service/alias （預設網址測試用途限制）
