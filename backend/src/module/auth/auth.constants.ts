/**
 * Single source of truth for the login session lifetime.
 *
 * The JWT `expiresIn` option is expressed in seconds, while the Express
 * cookie `maxAge` option is expressed in milliseconds. Deriving both from
 * this constant keeps the token and its cookie expiring together.
 */
export const AUTH_SESSION_TTL_SECONDS = 60 * 60; // 1 hour
export const AUTH_COOKIE_MAX_AGE_MS = AUTH_SESSION_TTL_SECONDS * 1000;
export const ACCESS_TOKEN_COOKIE_NAME = 'access_token';
