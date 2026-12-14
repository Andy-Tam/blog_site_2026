import * as dotenv from 'dotenv';
dotenv.config();

const parseOrigins = (value?: string): string[] =>
  (value ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export default {
  NODE_ENV: process.env['NODE_ENV'] ?? 'development',
  PORT: parseInt(process.env['PORT'] || '3000'),

  // Either a full connection string (Neon/Supabase/Render provide one)
  // or the individual DB_* settings below.
  DATABASE_URL: process.env['DATABASE_URL'],
  DB_TYPE: process.env['DB_TYPE'],
  DB_HOST: process.env['DB_HOST'],
  DB_PORT: parseInt(process.env['DB_PORT'] || '5432'),
  DB_USER: process.env['DB_USER'],
  DB_PASSWORD: process.env['DB_PASSWORD'],
  DB_DATABASE: process.env['DB_DATABASE'],
  // Managed Postgres (Neon/Supabase) usually requires TLS.
  DB_SSL: process.env['DB_SSL'] === 'true',
  // TypeORM schema auto-sync. Explicit DB_SYNCHRONIZE=true/false wins;
  // otherwise on in development, OFF in production (use migrations —
  // see backend/src/database/). Never enable against production data.
  DB_SYNCHRONIZE:
    process.env['DB_SYNCHRONIZE'] === 'true'
      ? true
      : process.env['DB_SYNCHRONIZE'] === 'false'
        ? false
        : (process.env['NODE_ENV'] ?? 'development') !== 'production',

  JWT_SECRET: process.env['JWT_SECRET'] ?? '',
  USER_PASSWORD_HASH_ROUND: process.env['USER_PASSWORD_HASH_ROUND'] ?? 10,

  // Public frontend origin(s) allowed by CORS (credentials mode).
  // CORS_WHITELIST accepts a comma-separated list; FRONTEND_URL is the
  // single-origin shorthand. Falls back to the Vite dev server.
  FRONTEND_URL: process.env['FRONTEND_URL'],
  CORS_ORIGINS: parseOrigins(
    process.env['CORS_WHITELIST'] ??
      process.env['FRONTEND_URL'] ??
      'http://localhost:5173',
  ),

  // Public site URL used to build absolute sitemap URLs.
  // TODO(launch): set to the real domain, e.g. https://blog.example.com
  SITE_URL: (
    process.env['SITE_URL'] ?? 'https://antrata.pages.dev'
  ).replace(/\/+$/, ''),

  // Set to 'true' when running behind a reverse proxy (Render/Railway/
  // Fly) so Express trusts X-Forwarded-* headers.
  TRUST_PROXY: process.env['TRUST_PROXY'] === 'true',
};
