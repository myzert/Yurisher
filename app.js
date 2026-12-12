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
      ? `https://music.youtube.com/playlist?list=${encodeURIComponent(id)}`
      : `https://music.youtube.com/channel/${encodeURIComponent(id)}`;

  document.title = `${titleFallback} · YuriMusic`;
  document.querySelector('#content-type').textContent = `${typeLabels[safeType]} · YURIMUSIC`;
  title.textContent = titleFallback;
  document.querySelector('#content-id').textContent = id ? `ID: ${id}` : 'Tautan ini belum memiliki ID konten.';
  setLink('#provider-ytm', ytUrl);
  // YuriMusic already accepts YouTube / YouTube Music ACTION_VIEW links.
  // Android routes this URL into YuriMusic when installed and otherwise opens the web page.
  setLink('#play-yuri', ytUrl);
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
  const metadataUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(ytUrl)}&format=json`;
  fetch(metadataUrl).then(r => { if (!r.ok) throw new Error('metadata unavailable'); return r.json(); }).then(meta => {
    title.textContent = meta.title || titleFallback;
    subtitle.textContent = meta.author_name || typeLabels[safeType];
    document.title = `${meta.title || titleFallback} · YuriMusic`;
    searchLinks(meta.title || id);
    document.querySelector('#spotify-hint').textContent = 'Cari judul di Spotify';
    document.querySelector('#deezer-hint').textContent = 'Cari judul di Deezer';
    if (meta.thumbnail_url) {
      const cover = document.querySelector('#cover');
      cover.src = meta.thumbnail_url;
      cover.hidden = false;
      document.querySelector('#cover-placeholder').hidden = true;
    }
  }).catch(() => { subtitle.textContent = 'Pilih layanan musik untuk membuka konten ini.'; });

  document.querySelector('#copy-link').addEventListener('click', async () => {
    const shareUrl = `${configBase}/${encodeURIComponent(safeType)}/${encodeURIComponent(id)}`;
    try { await navigator.clipboard.writeText(shareUrl); status.textContent = 'Tautan berhasil disalin'; }
    catch { status.textContent = shareUrl; }
  });
})();
