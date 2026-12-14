# ANTRATA 部署與 SEO 指南

呢份文件記錄點樣將 blog 放上網：前端用 Cloudflare Pages（免費、全球 CDN），
後端 NestJS + Postgres 用雲端平台。所有「placeholder」網域
（`antrata.pages.dev`、`blog.example.com`、`api.example.com`）上線前要換成真網域。

## 架構

```
讀者瀏覽器
   │
   ├── https://blog.example.com   前端 React SPA（Cloudflare Pages）
   │        │  axios（withCredentials，cookie 登入）
   │        ▼
   └── https://api.example.com    後端 NestJS API（Render / Railway / Fly.io / VPS）
            │
            ▼
       Postgres（Neon / Supabase / 平台內置）
```

**強烈建議前後端用同一個主網域嘅子網域**（例如 `blog.` + `api.`）。
登入 cookie 係 `sameSite=lax`：同 site（子網域之間）先會正常傳送；
如果前端喺 `*.pages.dev`、後端喺 `*.onrender.com`，屬跨 site，
瀏覽器唔會帶 cookie，登入會失效（除非改 cookie 做
`sameSite=none; secure`，但咁做要再評估 CSRF 風險，唔建議）。

## ⚠️ 上線前必須處理

1. **先 merge PR #4**（Privacy Policy cookie 更新 + session 到期修正），
   否則公開嘅私隱政策同實際 cookie 行為唔一致。
2. **Database schema 用 migrations**：`synchronize` 而家只喺
   development 預設開啟，production 預設關閉（可用
   `DB_SYNCHRONIZE=true/false` 覆寫，唔好喺 production 開）。
   全新 database 第一次部署要先跑 initial migration 建表，
   再跑 category seed：
   `cd backend && npm run migration:run && npm run seed:categories`
   （seed 名稱喺 `backend/src/database/category-seed.config.ts`，
   跑之前確認名單；seed 係 idempotent，跑多次唔會重複入。）
3. **換 placeholder 網域**：搜尋全 repo 嘅 `antrata.pages.dev` 同
   `example.com`，包括 `frontend/index.html`、`frontend/public/robots.txt`、
   `frontend/public/_redirects`（取消註解 sitemap proxy 嗰行），
   同埋設定下面嘅環境變數。
4. 設定強 `JWT_SECRET`（長隨機字串），唔好用 `.env.example` 嘅值。

## 前端：Cloudflare Pages

1. Cloudflare Dashboard → Workers & Pages → Create → Pages →
   Connect to Git，揀呢個 repo。
2. Build 設定：
   - Root directory：`frontend`
   - Build command：`npm run build`
   - Build output directory：`dist`
   - Node 版本：22 或以上（Pages 環境變數 `NODE_VERSION=22`）
3. 環境變數（Production）：
   - `VITE_API_URL=https://api.example.com`
   - `VITE_SITE_URL=https://blog.example.com`
   - `VITE_LOCAL_STORAGE_PAGE_THEME_KEY=pageTheme`
4. Custom domains：加入 `blog.example.com`（或主網域），跟指示加 DNS。
5. SPA fallback 同 security headers 已喺 `frontend/public/_redirects`
   同 `_headers` 設定好，build 時會自動複製去 dist。
   Sitemap proxy：取消 `_redirects` 入面嗰行註解並換成真 API 網域，
   令 `https://blog.example.com/sitemap.xml` 指向後端動態 sitemap。

> 備註：`_headers` 暫時冇加 Content-Security-Policy，因為 MUI/emotion
> 會注入 inline style，而且 API 網域未定。網域定咗之後可以再加 CSP
> （`style-src 'unsafe-inline'`、`connect-src` 指向 API 網域）。

## 後端：NestJS API

平台比較（2026 年概況，價格以官網為準）：

| 平台 | 優點 | 缺點 | 適合 |
|---|---|---|---|
| Render | 簡單、免費層可試、有內置 Postgres | 免費層會瞓覺（冷啟動慢） | 最快上線 |
| Railway | 部署體驗好、用量計費 | 冇長期免費 | 想省心 |
| Fly.io | 全球節點、效能好 | 設定較多（fly.toml） | 想控制多啲 |
| VPS（如 Hetzner） | 最平、最自由 | 自己維護更新／備份／HTTPS | 願意做維運 |

**建議路徑**：先用 Render 或 Railway 將 API + Postgres 一齊開，
跑順之後先考慮搬。Build／start 指令：

- Root directory：`backend`
- Build：`npm ci && npm run build`
- Start：`npm run start:prod`（即 `node dist/main`）
- Health check path：`/health`

Postgres 可以用平台內置，或者 Neon／Supabase 免費層
（攞 connection string 填 `DATABASE_URL`，通常要 `DB_SSL=true`）。

### 後端環境變數

見 `backend/.env.example`。Production 至少要設：

| 變數 | 說明 |
|---|---|
| `NODE_ENV=production` | 開啟 cookie `secure` 屬性 |
| `PORT` | 平台通常自動注入 |
| `TRUST_PROXY=true` | 喺反向代理之後（Render/Railway/Fly 都係） |
| `DATABASE_URL` 或 `DB_*` | Postgres 連線；託管 DB 多數加 `DB_SSL=true` |
| `JWT_SECRET` | 長隨機字串，唔好入 git |
| `FRONTEND_URL=https://blog.example.com` | CORS 白名單（或用 `CORS_WHITELIST` 逗號分隔多個） |
| `SITE_URL=https://blog.example.com` | Sitemap 絕對 URL 用 |

### Cookie / CORS 踩坑清單

- 前端 axios 已開 `withCredentials: true`；後端 CORS 必須回傳
  **指定 origin**（唔可以係 `*`）加 `credentials: true`——已設定，
  靠 `FRONTEND_URL`／`CORS_WHITELIST` 控制。
- Production 必須 HTTPS，否則 `secure` cookie 唔會儲存。
- 前後端同主網域子網域（見架構一節），`sameSite=lax` 先 work。
- 登入後即刻被登出：多數係上面三樣其中一樣，或者 `NODE_ENV`
  未 set 做 `production`。

## SEO 上線步驟

已完成嘅準備：

- 每頁 runtime title／description／canonical／Open Graph／Twitter card
  （`frontend/src/hooks/useSeo.ts`，路由層 wrapper；文章頁動態生成，
  連 JSON-LD Article 結構化數據）。
- 私人頁（登入、註冊、我的文章、撰寫／編輯、404）同未公開文章
  一律 `noindex`。
- `robots.txt`（封鎖 `/auth/`、`/articles/my`、`/articles/create`）。
- 後端動態 `GET /sitemap.xml`：靜態頁 + 已發布且公開文章
  （同公開列表同一可見性規則，草稿／私人文章唔會出現）。
- `site.webmanifest`、`og-image.svg`（1200×630）。

上線時要做：

1. 換走所有 placeholder 網域（見上面清單），重新 deploy。
2. Google Search Console：加入網域資源（DNS 驗證），提交
   `https://blog.example.com/sitemap.xml`。
3. 用 Search Console「網址審查」檢查首頁同其中一篇文章嘅索引狀態。
4. 之後加 analytics（例如 GA4／Plausible）或者廣告（AdSense）之前，
   **必須先更新 Privacy Policy** 講明追蹤／廣告 cookie，
   並按需要加 consent——現行政策寫明「冇 analytics，
   日後加入會先更新政策」，唔好跳過呢步。
5. Buy Me a Coffee／AdSense 屬於之後嘅變現步驟：先有穩定流量同
   自訂網域，申請成功率同收入先有意義。

> SPA 限制：SEO tag 係 JS 執行後先更新，Google 可以處理，
> 但部分社交平台爬蟲唔執行 JS，分享文章時可能只睇到
> `index.html` 嘅預設 OG tag。日後想改善，可以做 prerender
> （build 時預渲染靜態頁）或喺 Cloudflare 用 Worker 改寫 meta。

## Pre-launch checklist

- [ ] PR #4 已 merge（私隱政策同 cookie 行為一致）
- [ ] 真網域已買，前端／API 子網域 DNS 設定好，HTTPS 生效
- [ ] Placeholder 網域全部換走（`antrata.pages.dev`、`example.com`）
- [ ] `_redirects` sitemap proxy 已啟用並換真 API 網域
- [ ] 前端環境變數：`VITE_API_URL`、`VITE_SITE_URL`
- [ ] 後端環境變數：`NODE_ENV=production`、`JWT_SECRET`、`FRONTEND_URL`、
      `SITE_URL`、`TRUST_PROXY=true`、DB 連線
- [ ] 註冊／登入／登出喺 production 網域實測成功（cookie 正常）
- [ ] 發布一篇公開文章，確認 sitemap 有佢、草稿冇出現
- [ ] Search Console 驗證 + 提交 sitemap
- [ ] DB 備份策略（託管平台自動備份或定期 dump）
- [ ] 全新 DB 已跑 `npm run migration:run` + `npm run seed:categories`，production `DB_SYNCHRONIZE` 未開
