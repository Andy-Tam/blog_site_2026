// Cloudflare Pages Function for GET /sitemap.xml
//
// Pages project root directory is `frontend`, so this file lives at
// frontend/functions/sitemap.xml.ts and is routed to /sitemap.xml.
//
// Why not _redirects? Pages _redirects 200 rewrites only work for
// paths inside the same project; a rewrite to an external domain
// (https://api.antrata.com/sitemap.xml) is ignored and the request
// falls through to the SPA fallback, returning HTML. This function
// fetches the backend's dynamic sitemap and returns it as XML.

const UPSTREAM_SITEMAP_URL = 'https://api.antrata.com/sitemap.xml';

export async function onRequestGet(): Promise<Response> {
  let upstream: Response;
  try {
    upstream = await fetch(UPSTREAM_SITEMAP_URL, {
      headers: { accept: 'application/xml' },
    });
  } catch {
    return new Response('Sitemap upstream unavailable', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  if (!upstream.ok) {
    return new Response('Sitemap upstream unavailable', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  const body = await upstream.text();
  return new Response(body, {
    status: 200,
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      // Short cache: new articles appear in the sitemap within minutes,
      // while crawlers do not hit the backend on every request.
      'cache-control': 'public, max-age=300, s-maxage=300',
    },
  });
}
