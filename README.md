# Yurisher

Yurisher adalah Cloudflare Worker yang menyajikan halaman share YuriMusic dari static assets Worker. Tidak menggunakan GitHub Pages, server aplikasi, database, atau penyimpanan metadata. Link share hanya menyimpan jenis konten dan ID YouTube Music.

## Format URL

```text
https://music.yuri.biz.id/share/track/VIDEO_ID
https://music.yuri.biz.id/share/album/ALBUM_ID
https://music.yuri.biz.id/share/playlist/PLAYLIST_ID
https://music.yuri.biz.id/share/artist/CHANNEL_ID
https://music.yuri.biz.id/share/user/CHANNEL_ID
```

Halaman mengambil judul, nama kreator, dan artwork melalui YouTube oEmbed di browser. Jika metadata tidak tersedia, ID dan pilihan layanan tetap tampil. YouTube Music dibuka langsung; Spotify dan Deezer mencari judul dari metadata yang ditemukan.

## Deploy langsung dari repo

### Dengan GitHub Actions

1. Buat Cloudflare API token dengan izin deploy Workers dan catat Account ID.
2. Di GitHub repo, tambahkan Actions secrets `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID`.
3. Push ke `main` atau jalankan workflow **Deploy Yurisher Worker**. Saat menjalankan manual, masukkan `share_base_url`; untuk deploy otomatis, isi GitHub Actions variable `SHARE_BASE_URL`.
5. Di Cloudflare, tambahkan custom domain Worker `music.yuri.biz.id` (atau hostname pilihanmu). URL domain harus sesuai dengan `SHARE_BASE_URL`.

Setelah custom domain Worker aktif, halaman dan rute `/share/{jenis}/{id}` dilayani langsung oleh Worker. Rute khusus diatur di `worker/worker.js` dan aset web berada di `public/`.

### Deploy lokal dengan Wrangler

```sh
npx wrangler deploy --config worker/wrangler.toml
```

Login terlebih dahulu dengan `npx wrangler login`, atau set `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID` di environment.

## Mengganti URL saat build

Masukkan `SHARE_BASE_URL` saat menjalankan workflow deploy manual, atau isi repository variable `SHARE_BASE_URL` untuk deploy otomatis. Dengan Wrangler, nilai itu bisa diberikan saat deploy:

```sh
npx wrangler deploy --config worker/wrangler.toml --var "SHARE_BASE_URL:https://music.yuri.biz.id/share"
```

Untuk Android, gunakan nilai yang sama:

```sh
./gradlew assembleRelease -PshareBaseUrl=https://music.yuri.biz.id/share
```

URL share dari tombol lagu hanya menyertakan ID track, tanpa nama lagu.

## Pencarian playlist YuriMusic

Aplikasi YuriMusic menyediakan filter **Playlists** dan mencari playlist/album publik melalui YouTube Music. Yurisher menampilkan link playlist dari ID; Worker ini tidak menerbitkan playlist lokal menjadi katalog global. Itu memerlukan layanan data bersama.
