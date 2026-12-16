# ANTRATA 部署指南（實際架構，2026-12-15 上線）

## 架構

| 部分 | 服務 |
|---|---|
| https://antrata.com（blog frontend） | Cloudflare Pages（project `blog-site-2026`，root `frontend`，build `npm run build`，output `dist`） |
| https://tools.antrata.com（工具站） | Cloudflare Pages（另一個 repo） |
| https://api.antrata.com（NestJS backend） | Linode Nanode 1GB Singapore，Docker Compose + Caddy（自動 HTTPS） |
| Database | Neon PostgreSQL（Singapore），同 VPS 分開 |
| DNS / Email | Cloudflare DNS；Email Routing `hello@antrata.com` |
| www | Cloudflare Redirect Rule：`www.antrata.com` 301 → `antrata.com` |

`api` 嘅 A record 必須係 DNS only（灰雲），唔好開 Cloudflare proxy，
否則 Caddy 申請／續期 Let's Encrypt 證書會受干擾。

前後端同屬 `antrata.com` 子網域，登入 cookie `sameSite=lax` 先正常傳送。

## Frontend（Cloudflare Pages）

- Production branch `main`；push 去 main 自動部署，PR 有 Preview URL。
- Environment variables（Production）：
  - `VITE_API_URL=https://api.antrata.com`
  - `VITE_SITE_URL=https://antrata.com`
  - `VITE_LOCAL_STORAGE_PAGE_THEME_KEY=pageTheme`
  - `NODE_VERSION=22`
- `/sitemap.xml` 由 Pages Function（`frontend/functions/sitemap.xml.ts`，
  因 Pages root 係 `frontend`）fetch 後端動態 sitemap 再回傳 XML；
  `_redirects` 只做 SPA fallback（Pages `_redirects` 唔可以 proxy
  去外部 domain，寫咗會被忽略）。

## Backend（Linode + Docker Compose + Caddy）

Repo root 有 `docker-compose.yml` + `Caddyfile`，`backend/Dockerfile`
係 multi-stage build。Backend 唔直接開 port 出街，只經 Caddy 反向代理。

Server 上嘅 root `.env`（**唔入 git**，權限 600）需要：
`NODE_ENV=production`、`PORT=3000`、`TRUST_PROXY=true`、`DATABASE_URL`
（Neon pooled）、`DB_SSL=true`、`JWT_SECRET`（長隨機字串）、
`USER_PASSWORD_HASH_ROUND=10`、`FRONTEND_URL=https://antrata.com`、
`CORS_WHITELIST=https://antrata.com,https://www.antrata.com`、
`SITE_URL=https://antrata.com`。

首次部署（全新 DB）：
```bash
git clone https://github.com/Andy-Tam/blog_site_2026.git
cd blog_site_2026
# 填好 .env 之後：
docker compose build backend
docker compose run --rm backend npx typeorm migration:run -d dist/database/data-source.js
docker compose run --rm backend node dist/database/seed-categories.js
docker compose up -d
```
Production `synchronize` 預設關，schema 改動一律用 migration。
首次開戶模式：users 表空時先容許註冊，部署後即刻註冊作者帳戶，
之後公開註冊自動封閉（403）。

日常更新：
```bash
git pull
docker compose build backend
# 如有新 migration，先跑 migration:run
docker compose up -d
docker compose logs --tail=50
```

## 保安同維護

- SSH 只准 key 登入（密碼同 root 登入已閂）；後備用 Linode Lish Console。
- ufw 只開 22/80/443；fail2ban + unattended-upgrades。
- 每月：`apt update && apt upgrade`、睇 docker log 同磁碟用量、
  Neon 用量檢查、pg_dump 備份。
- `caddy_data` volume 存 TLS 證書，唔好刪。

## SEO / 之後

- Google Search Console 加 domain property（DNS 驗證），提交
  `https://antrata.com/sitemap.xml` 同 `https://tools.antrata.com/sitemap.xml`。
- 加 analytics / AdSense 之前，必須先更新 Privacy Policy 說明追蹤／
  廣告 cookie，並按需要加 consent。

<!-- Redeploy trigger 2026-12-16: Pages Git reconnect, deploy merged PR #9. -->
