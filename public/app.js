(() => {
  const typeLabels = {track:'LAGU', album:'ALBUM', playlist:'PLAYLIST', artist:'ARTIS', user:'PROFIL'};
  const labels = {track:'Lagu dibagikan lewat YuriMusic',album:'Album dibagikan lewat YuriMusic',playlist:'Playlist dibagikan lewat YuriMusic',artist:'Artis di YuriMusic',user:'Profil YuriMusic'};
  const path = location.pathname.split('/').filter(Boolean);
  const routeIndex = path.lastIndexOf('share');
  const type = path[routeIndex + 1] || new URLSearchParams(location.search).get('type') || 'track';
  const id = decodeURIComponent(path[routeIndex + 2] || new URLSearchParams(location.search).get('id') || '').trim();
  const safeType = Object.hasOwn(typeLabels, type) ? type : 'track';
  const configBase = String(window.YURI_SHARE_BASE_URL || `${location.origin}/share`).replace(/\/$/, '');
  const title = document.querySelector('#title');
  const subtitle = document.querySelector('#subtitle');
  const status = document.querySelector('#status');
  const titleFallback = labels[safeType];
  const setLink = (selector, href) => { document.querySelector(selector).href = href; };
  const ytUrl = safeType === 'track'
    ? `https://music.youtube.com/watch?v=${encodeURIComponent(id)}`
    : safeType === 'playlist' || safeType === 'album'
      ? `https://music.youtube.com/playlist?list=${encodeURIComponent(id.startsWith('VL') ? id.slice(2) : id)}`
      : `https://music.youtube.com/channel/${encodeURIComponent(id)}`;

  document.title = `${titleFallback} · YuriMusic`;
  document.querySelector('#content-type').textContent = `${typeLabels[safeType]} · YURIMUSIC`;
  title.textContent = titleFallback;
  document.querySelector('#content-id').textContent = id ? `ID: ${id}` : 'Tautan ini belum memiliki ID konten.';
  setLink('#provider-ytm', ytUrl);
  const playYuriUrl = /Android/i.test(navigator.userAgent)
    ? `intent://${ytUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.yurimusic;S.browser_fallback_url=${encodeURIComponent(ytUrl)};end`
    : ytUrl;
  setLink('#play-yuri', playYuriUrl);
  if (!id || !/^[\w-]{2,160}$/.test(id)) {
    subtitle.textContent = 'Tautan konten tidak valid. Periksa kembali ID yang dibagikan.';
    document.querySelectorAll('.provider, #play-yuri').forEach(el => { el.setAttribute('aria-disabled','true'); el.addEventListener('click',e=>e.preventDefault()); });
    return;
  }

  const searchLinks = (name) => {
    const term = encodeURIComponent(name || id);
    setLink('#provider-spotify', `https://open.spotify.com/search/${term}`);
    setLink('#provider-deezer', `https://www.deezer.com/search/${term}`);
  };
  searchLinks(id);
  const metadataUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(ytUrl.replace('music.youtube.com', 'www.youtube.com'))}&format=json`;
  fetch(metadataUrl).then(r => { if (!r.ok) throw new Error('metadata unavailable'); return r.json(); }).then(meta => {
    const ogTitle = document.querySelector('meta[name="yuri:title"]')?.content;
    const ogImage = document.querySelector('meta[name="yuri:image"]')?.content;
    const displayTitle = ogTitle || meta.title || titleFallback;
    title.textContent = displayTitle;
    subtitle.textContent = document.querySelector('meta[name="author"]')?.content || meta.author_name || typeLabels[safeType];
    document.title = `${displayTitle} · YuriMusic`;
    searchLinks(displayTitle);
    document.querySelector('#spotify-hint').textContent = 'Cari judul di Spotify';
    document.querySelector('#deezer-hint').textContent = 'Cari judul di Deezer';
    const thumbnail = ogImage || meta.thumbnail_url;
    if (thumbnail) {
      const cover = document.querySelector('#cover');
      cover.src = thumbnail;
      cover.hidden = false;
      document.querySelector('#cover-placeholder').hidden = true;
    }
  }).catch(() => {
    const ogTitle = document.querySelector('meta[name="yuri:title"]')?.content;
    const ogImage = document.querySelector('meta[name="yuri:image"]')?.content;
    if (ogTitle) title.textContent = ogTitle;
    subtitle.textContent = document.querySelector('meta[name="author"]')?.content || 'Pilih layanan musik untuk membuka konten ini.';
    if (ogImage) {
      const cover = document.querySelector('#cover');
      cover.src = ogImage;
      cover.hidden = false;
      document.querySelector('#cover-placeholder').hidden = true;
    }
  });

  document.querySelector('#copy-link').addEventListener('click', async () => {
    const shareUrl = `${configBase}/${encodeURIComponent(safeType)}/${encodeURIComponent(id)}`;
    try { await navigator.clipboard.writeText(shareUrl); status.textContent = 'Tautan berhasil disalin'; }
    catch { status.textContent = shareUrl; }
  });
})();
