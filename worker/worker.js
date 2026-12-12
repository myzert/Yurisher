/**
 * Share-page router running on Cloudflare Workers Static Assets.
 * The worker stores no share data: the URL itself contains the type and ID.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    if (url.pathname === '/config.js') {
      const baseUrl = env.SHARE_BASE_URL || 'https://music.yuri.biz.id/share';
      const body = `window.YURI_SHARE_BASE_URL = ${JSON.stringify(baseUrl)};`;
      return new Response(body, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300'
        }
      });
    }

    const base = new URL(env.SHARE_BASE_URL || 'https://music.yuri.biz.id/share');
    const basePath = base.pathname.replace(/\/$/, '') || '/';
    const isSharePath = basePath === '/'
      ? /^\/(track|album|playlist|artist|user)(\/|$)/.test(url.pathname)
      : url.pathname === basePath || url.pathname.startsWith(`${basePath}/`);

    if (isSharePath) {
      const route = basePath === '/' ? url.pathname : url.pathname.slice(basePath.length);
      const parts = route.split('/').filter(Boolean);
      if (parts.length > 0 && (parts.length !== 2 || !['track', 'album', 'playlist', 'artist', 'user'].includes(parts[0]))) {
        return new Response('Share link not found', { status: 404 });
      }
      const indexUrl = new URL('/index.html', url);
      return env.ASSETS.fetch(new Request(indexUrl, request));
    }

    return env.ASSETS.fetch(request);
  }
};
