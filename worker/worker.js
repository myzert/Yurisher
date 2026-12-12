/**
 * Tiny path router for a GitHub Pages static share site.
 * Set PAGES_ORIGIN to the full Pages project URL, e.g. https://myzert.github.io/Yurisher.
 * Bind the Worker to your custom host and route; it keeps no state.
 */
export default {
  async fetch(request, env) {
    const publicUrl = new URL(request.url);
    const pagesBase = new URL(env.PAGES_ORIGIN);
    const assetNames = new Set(['index.html', 'app.js', 'styles.css', 'config.js', '404.html']);
    const pathTail = publicUrl.pathname.split('/').filter(Boolean).at(-1) || '';
    const isAsset = assetNames.has(pathTail);
    const upstream = new URL(pagesBase);
    upstream.pathname = isAsset
      ? `${pagesBase.pathname.replace(/\/$/, '')}/${pathTail}`
      : `${pagesBase.pathname.replace(/\/$/, '')}/index.html`;
    upstream.search = publicUrl.search;
    return fetch(new Request(upstream, request));
  }
};
