# Yurisher

Yurisher adalah Cloudflare Worker yang menyajikan halaman share dari static assets Worker. Tidak menggunakan GitHub Pages, server aplikasi, database, atau penyimpanan metadata. Link share hanya menyimpan jenis konten dan ID YouTube Music.

## Format URL

```text
https://music.yuri.biz.id/share/track/VIDEO_ID
https://music.yuri.biz.id/share/album/ALBUM_ID
https://music.yuri.biz.id/share/playlist/PLAYLIST_ID
https://music.yuri.biz.id/share/artist/CHANNEL_ID
https://music.yuri.biz.id/share/user/CHANNEL_ID
```

Halaman mengambil judul, nama kreator, dan artwork melalui YouTube oEmbed di browser. Jika metadata tidak tersedia, ID dan pilihan layanan tetap tampil. YouTube Music dibuka langsung; Spotify dan Deezer mencari judul dari metadata yang ditemukan.

## Sambungkan repo lewat dashboard Cloudflare

1. Di Cloudflare, buka **Workers & Pages → Create application → GitHub**, lalu pilih repo `myzert/Yurisher` dan branch `main`.
2. Set nama Worker menjadi `yurisher-router`, sesuai `name` di `worker/wrangler.toml`.
3. Gunakan root direktori repo. Build command boleh dikosongkan; deploy command:

   ```sh
   npx wrangler deploy --config worker/wrangler.toml --var "SHARE_BASE_URL:$SHARE_BASE_URL"
   ```

4. Tambahkan build variable `SHARE_BASE_URL`, misalnya `https://music.yuri.biz.id/share`.
5. Deploy dari dashboard, lalu tambahkan custom domain Worker `music.yuri.biz.id` di pengaturan Worker.

Worker menyajikan halaman dan rute `/share/{jenis}/{id}` dari aset di `public/`. Saat repo terhubung ke Workers Builds, Cloudflare akan menjalankan build/deploy saat ada commit ke branch produksi; status dan pengaturan build dikelola di dashboard Cloudflare.

## Deploy manual dengan Wrangler

```sh
npx wrangler login
npx wrangler deploy --config worker/wrangler.toml --var "SHARE_BASE_URL:https://music.yuri.biz.id/share"
```

Ganti nilai `SHARE_BASE_URL` dengan alamat share yang dipakai. Untuk build Android, masukkan nilai yang sama:

```sh
./gradlew assembleRelease -PshareBaseUrl=https://music.yuri.biz.id/share
```

URL share dari tombol lagu hanya menyertakan ID track, tanpa nama lagu.

## Pencarian playlist YuriMusic

Aplikasi YuriMusic menyediakan filter **Playlists** dan mencari playlist/album publik melalui YouTube Music. Yurisher menampilkan link playlist dari ID; Worker ini tidak menerbitkan playlist lokal menjadi katalog global. Itu memerlukan layanan data bersama.
