# Yurisher

Static share pages for YuriMusic. Share URLs contain only a content type and its YouTube Music ID; the page fetches public preview metadata in the visitor's browser. No API key or application server is required.

## URL format

```text
https://music.yuri.biz.id/share/track/VIDEO_ID
https://music.yuri.biz.id/share/album/ALBUM_ID
https://music.yuri.biz.id/share/playlist/PLAYLIST_ID
https://music.yuri.biz.id/share/artist/CHANNEL_ID
https://music.yuri.biz.id/share/user/CHANNEL_ID
```

The production base URL is configurable at build/deploy time. Change the GitHub Actions repository variable `SHARE_BASE_URL` to your own origin and share path, for example `https://music.yuri.biz.id/share`. For a local preview, edit `config.js`.

YuriMusic builds accept the same value with `./gradlew assembleRelease -PshareBaseUrl=https://music.yuri.biz.id/share`; tracks shared from the player use `/track/VIDEO_ID` and never put the title in the URL.

## Deploy with GitHub Pages

1. Push this repository to `myzert/Yurisher`.
2. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the source.
3. Set the repository variable `SHARE_BASE_URL` to the public share URL.
4. Run the **Deploy static share page** workflow, or push to `main`.
5. Configure your public hostname for the Cloudflare Worker as described below.

GitHub Pages serves static files. For clean `/share/type/id` routes on a custom domain, route that hostname through the included Cloudflare Worker (`worker/worker.js`) and set `PAGES_ORIGIN` to the GitHub Pages origin, such as `https://myzert.github.io/Yurisher`. The Worker rewrites share paths to the static page; it stores no content and requires no database. This repository is the source for both the static page and Worker deployment.

Deploy the Worker with Wrangler:

```sh
npx wrangler deploy --config worker/wrangler.toml
npx wrangler secret put PAGES_ORIGIN --config worker/wrangler.toml
# Enter your GitHub Pages origin when prompted.
```

Configure the Worker route or custom domain for `music.yuri.biz.id/*`. `SHARE_BASE_URL` should match the public base URL including `/share`. For the GitHub Pages project URL, `PAGES_ORIGIN` includes the repository path, for example `https://myzert.github.io/Yurisher`.

## Preview

Open `index.html` in a browser through a local web server. Example links can be generated using the URL format above. The share page uses YouTube's public oEmbed endpoint to obtain a title, creator, and artwork. If metadata is unavailable, it still displays the content ID and provider actions.

Provider actions open YouTube Music directly or search Spotify/Deezer using the fetched title. The **Buka di YuriMusic** action uses the YouTube Music URL that the Android app already accepts through its `ACTION_VIEW` filter (application ID `com.yurimusic`). Android App Links on your share domain require a verified domain and an `assetlinks.json` file matching the signing certificate, plus a matching `autoVerify` intent filter in the Android app.

## Search playlists in YuriMusic

The app already exposes a **Playlists** search filter and parses public YouTube Music playlist/album results. This static share site does not publish playlists or create a global catalog; public playlist discovery comes from YouTube Music search. A custom YuriMusic-wide catalog would need a shared data service.
