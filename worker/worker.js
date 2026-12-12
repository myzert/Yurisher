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
      const page = await env.ASSETS.fetch(new Request(indexUrl, request));
      if (!page.ok || request.method === 'HEAD' || parts.length !== 2) return page;

      const [type, id] = parts;
      if (!/^[\w-]{2,160}$/.test(id)) return new Response('Invalid share ID', { status: 400 });
      const mediaId = (type === 'playlist' || type === 'album') && id.startsWith('VL') ? id.slice(2) : id;
      const sourceUrl = type === 'track'
        ? `https://www.youtube.com/watch?v=${encodeURIComponent(mediaId)}`
        : type === 'playlist' || type === 'album'
          ? `https://www.youtube.com/playlist?list=${encodeURIComponent(mediaId)}`
          : `https://www.youtube.com/channel/${encodeURIComponent(mediaId)}`;

      let metadata = null;
      try {
        const oembed = new URL('https://www.youtube.com/oembed');
        oembed.searchParams.set('url', sourceUrl);
        oembed.searchParams.set('format', 'json');
        const response = await fetch(oembed, { headers: { Accept: 'application/json' } });
        if (response.ok) metadata = await response.json();
      } catch {
        // The share preview still works with its ID if YouTube metadata is unavailable.
      }

      const labels = { track: 'Lagu', album: 'Album', playlist: 'Playlist', artist: 'Artis', user: 'Profil' };
      const title = metadata?.title || `${labels[type]} di YuriMusic`;
      const description = metadata?.author_name || `Buka ${labels[type].toLowerCase()} ini di YuriMusic`;
      const image = metadata?.thumbnail_url || (type === 'track' ? `https://i.ytimg.com/vi/${encodeURIComponent(mediaId)}/hqdefault.jpg` : '');
      const escapeHtml = (value) => String(value).replace(/[&<>\"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[ch]);
      const socialTags = [
        `<meta property="og:type" content="website">`,
        `<meta property="og:url" content="${escapeHtml(url.href)}">`,
        `<meta property="og:title" content="${escapeHtml(title)} · YuriMusic">`,
        `<meta property="og:description" content="${escapeHtml(description)}">`,
        image ? `<meta property="og:image" content="${escapeHtml(image)}">` : '',
        image ? `<meta name="twitter:card" content="summary_large_image">` : `<meta name="twitter:card" content="summary">`,
        `<meta name="author" content="${escapeHtml(description)}">`,
        `<meta name="yuri:title" content="${escapeHtml(title)}">`,
        image ? `<meta name="yuri:image" content="${escapeHtml(image)}">` : ''
      ].filter(Boolean).join('\n  ');
      const html = (await page.text()).replace('</head>', `  ${socialTags}\n</head>`);
      const headers = new Headers(page.headers);
      headers.set('Content-Type', 'text/html; charset=utf-8');
      headers.set('Cache-Control', 'public, max-age=300, s-maxage=1800');
      headers.delete('Content-Length');
      headers.delete('Content-Encoding');
      headers.delete('ETag');
      return new Response(html, { status: page.status, headers });
    }

    return env.ASSETS.fetch(request);
  }
};
