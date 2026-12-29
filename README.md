# Portal Aspirasi RKS UDINUS Salatiga (versi Netlify)

Halaman statis + Netlify Functions (Node.js). Penyimpanan: Netlify Database (Postgres) bila aktif,
otomatis beralih ke Netlify Blobs bila tidak (tanpa konfigurasi).

Alur sama dengan versi Laravel: flag 1 di `/robots.txt` (base64), form dengan splash
"I WATCH YOU", unggah PNG, flag 2 di `/uploads/flag.txt`, lalu halaman terima kasih.
Status tahap disimpan di cookie HttpOnly bertanda tangan (HMAC), sehingga tahap tidak bisa dilompati
lewat API.

## Struktur

    public/                 halaman statis (index, form, verifikasi, selesai) + css/js
    netlify/functions/      gate, session, upload, submit, robots, uploads, admin
    netlify/lib/util.mjs    token cookie, perbandingan flag
    netlify/lib/store.mjs   penyimpanan aspirasi (Database, cadangan Blobs)
    netlify.toml            konfigurasi build dan redirect

## Deploy

1. Push folder ini ke repository GitHub.
2. Netlify: Add new site > Import an existing project > pilih repo. Build command kosong, publish directory `public`
   (sudah diatur di `netlify.toml`).
3. Site configuration > Environment variables, isi:

       SESSION_SECRET   string acak minimal 32 karakter   (WAJIB)
       ADMIN_TOKEN      token untuk membaca data lewat /api/admin   (disarankan)
       FLAG_1           (opsional, ganti flag 1)
       FLAG_2           (opsional, ganti flag 2)

   Membuat SESSION_SECRET di PowerShell:

       [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])

4. Deploy ulang (Deploys > Trigger deploy) setelah variabel diisi.
5. Letakkan logo di `public/img/logo-udinus.png`.

Aktivasi database TIDAK wajib. Tanpa database, aspirasi disimpan di Netlify Blobs secara otomatis.

## Melihat dan mengekspor data

Buka `https://NAMA-SITUS.netlify.app/admin`, masukkan `ADMIN_TOKEN` (minimal 16 karakter), lalu pilih
TAMPILKAN, EKSPOR EXCEL, atau EKSPOR WORD. Data disimpan di Netlify Database, atau di Netlify Blobs
bila database tidak tersedia; keduanya digabung saat ditampilkan.

## Uji lokal (opsional)

    npm install
    npm install -g netlify-cli
    copy .env.example .env     (isi nilainya)
    netlify dev

## Catatan

- Jika pengiriman flag 2 gagal: buka Netlify > Logs > Functions > `submit`. Pesan "Flag benar, tetapi penyimpanan gagal"
  berarti Database dan Blobs sama-sama bermasalah.
- PNG yang diunggah hanya divalidasi (signature dan ukuran), tidak disimpan.
- `/uploads` bersifat virtual dan memuat flag.txt, catatan.txt, serta backup_flag.txt (flag palsu).
- Rate limit per IP dipasang pada `/api/admin` dan `/api/submit` (paket Free hanya mengizinkan 2 aturan).
