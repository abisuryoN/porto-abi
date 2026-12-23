# Abi Suryo Negoro

Portofolio dwibahasa dengan React 19, Vite 8 dan Tailwind CSS 3. Build menghasilkan HTML statis yang bisa dibaca tanpa JavaScript. React mengaktifkan navigasi, karusel proyek, surat dua halaman dan album. GSAP menangani paralaks hero. Preferensi pengurangan gerak berlaku untuk animasi dan gulir.

## Menjalankan

Gunakan Node.js 22.23 atau versi 22 yang kompatibel dengan Vite dan npm. Instalasi bersih memakai lockfile.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

## Memeriksa rilis lokal

```sh
npm run lint
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Buka http://127.0.0.1:4173/ dan /en/. Untuk uji regresi, jalankan `python3 tests/browser.py` dari terminal kedua dengan Playwright Python dan Chrome terpasang. Pilihan browser dapat diubah melalui CHROME_CHANNEL. Hasil lokal disimpan di .taste-skill/refinement/qa dan diabaikan Git. Uji khusus timeline pengalaman dan seluruh 21 bukaan album dengan perintah berikut.

```sh
PORTFOLIO_URL=http://127.0.0.1:4173 python3 -B tests/refinement.py
```

```sh
npm audit
npx lighthouse@13.9.0 http://127.0.0.1:4173/ --chrome-flags="--headless" --output=html --output-path=.taste-skill/mobile.html
npx lighthouse@13.9.0 http://127.0.0.1:4173/ --chrome-flags="--headless" --preset=desktop --output=html --output-path=.taste-skill/desktop.html
```

## Intro kartu identitas

Kartu muncul di `/` atau `/en/` sampai pengunjung menutupnya. Tombol tutup dan Escape menyimpan `portfolio-intro=closed` di `sessionStorage`. Memuat ulang sebelum menutup kartu akan menampilkan intro lagi. Jika browser memblokir penyimpanan sesi, riwayat halaman menyimpan status untuk entri itu saja. Tautan ke bagian tertentu, studi kasus dan navigasi kembali ke proyek tetap membuka tujuan langsung.

Gunakan `/?intro=1` atau `/en/?intro=1` untuk memutar ulang intro meski sudah ditutup. Hapus parameter dari URL untuk kembali mengikuti status sesi. Parameter ini tidak mengaktifkan intro pada halaman studi kasus.

Tarik kartu dengan mouse atau sentuhan. Ketuk kartu atau pilih **Balik kartu** untuk membaca sisi sebaliknya. Dengan keyboard, gunakan Tab untuk memilih kartu, tombol panah untuk mengayunkan, Enter untuk membalik, dan Escape untuk menutup. Preferensi pengurangan gerak menampilkan kartu statis yang masih dapat dibalik.

Komponen berada di `src/components/intro/`. Gambar kartu memakai `public/images/id/Potret frontal dengan lengan rileks.png` dan teks hero. Three.js dimuat sesuai kebutuhan. Simulasi tali berjalan dengan langkah tetap 1/120 detik dan juga dipakai oleh versi Canvas 2D saat WebGL tidak tersedia.

Jalankan pengujian berikut dari terminal kedua saat preview lokal berjalan. Rekaman WebM, tangkapan layar, dan sampel gerak disimpan di `.taste-skill/intro/`, di luar hasil build.

```sh
node tests/intro-physics.mjs
python3 -B tests/intro.py
python3 -B tests/intro_modes.py
python3 -B tests/intro.py --record
python3 -B tests/case_context.py
python3 -B tests/navigation.py
```

Untuk uji sentuh, jalankan dev dan preview bersamaan. Skrip memakai Chrome dan WebKit dari instalasi Playwright Python. Setiap ukuran memakai konteks baru. Rekaman dimulai sebelum navigasi. Skrip memeriksa apakah intro menutupi beranda, kartu mengikuti sentuhan, kartu berayun sesudah dilepas dan sambutan selesai. Hasil per port, browser dan ukuran tersimpan di `.taste-skill/mobile-intro/`. Simulasi WebGL gagal juga menguji bahasa Inggris dan `?intro=1` sesudah sesi ditandai selesai.

```sh
python3 -m playwright install webkit
node tests/mobile-intro.mjs
node tests/mobile-intro.mjs webkit 4173 390 fallback
node tests/mobile-intro.mjs chrome 4173 390 fallback
```

## Membandingkan dengan tampilan asli

Jalankan revisi di port 5173. Untuk referensi lokal, buat salinan terpisah dari checkpoint agar perubahan di direktori kerja tetap utuh. Jalankan dari akar proyek di terminal lain.

```sh
reference=$(mktemp -d)
git archive 647bd23 | tar -x -C "$reference"
(cd "$reference" && npm ci && npm run build)
python3 -m http.server 4287 --bind 127.0.0.1 --directory "$reference/dist"
```

Tes berikut membaca situs publik dan dua versi lokal. Chrome mengambil gambar pada enam lebar layar, kemudian mengukur gerakan pada 390 dan 1440 piksel. Gunakan hanya argumen `revision` untuk memperbarui hasil lokal dengan referensi tersimpan. Simpan hasil di `.taste-skill/restore` untuk tinjauan pribadi. Gambar referensi produksi bisa memuat foto lama.

```sh
python3 tests/dev.py
python3 tests/visual.py production checkpoint revision
python3 -B tests/motion.py production checkpoint revision
python3 -B tests/compare.py
```

## Konten dan data

- Edit metadata proyek dan tautan di src/data/projectsData.js. Edit isi, alur dan relasi studi kasus di src/data/cases.js. Gunakan slug yang sama. Simpan gambar demo di public/images/projects dalam rasio 8 banding 5.
- Teks dan label beranda berada di src/data/translations.js. Konten teknis memakai parameter en. Bahasa adalah bagian dari URL. Halaman utama berada di / dan /en/. Studi kasus berada di /projects/{slug}/ dan /en/projects/{slug}/.
- Foto dokumentasi asli telah mendapat izin publikasi dari pemilik portofolio. Daftar foto album ada di src/data/teachingPhotos.js. Folder public/images/teaching/album berisi salinan WebP tanpa blur, dalam urutan 01–41 dari 647bd23 untuk 21 bukaan buku. Periksa kembali setiap tambahan foto sebelum rilis. Lengkapi photoAlt di kedua bahasa saat menambah foto. Jangan simpan master foto siswa, sumber privat, dump atau berkas kredensial di public. Semua file dalam public disalin ke dist.
- Ruang Instruktur berasal dari repository privat umkmprd2. Kode sumber dan data operasionalnya tidak disalin ke situs. Pratinjau Afbenesia direkonstruksi dari antarmuka Blade dengan data sintetis dan bukan tangkapan layar instalasi yang sedang berjalan. Akses GitHub tetap terbatas.
- CV berada di public/images/cv. Perbarui berkas PDF bila periode atau informasi pribadi berubah.
- File HTML berbahasa, metadata, JSON-LD dan sitemap dibuat oleh scripts/prerender.mjs dan src/data/metadata.js. Periksa hasil akhir lewat preview, karena server pengembangan menggunakan template Vite.

### Sertifikasi dan pelatihan

Tambahkan entri di `src/data/certifications.js` dengan `id` unik, `title`, `issuer`, dan `issued` dalam format `YYYY-MM` atau `YYYY-MM-DD` sesuai dokumen. Gunakan `number` jika ada. Daftar ini juga mengisi JSON-LD di beranda. Label antarmuka kedua bahasa ada di `src/data/translations.js`.

Salin PDF asli yang boleh ditampilkan ke `public/certificates/` tanpa menyunting atau mencetak ulang PDF bertanda tangan elektronik. Ekspor halaman pertama secara terpisah sebagai WebP kecil untuk `thumbnail` dan WebP resolusi lebih tinggi untuk `preview`. Isi ketiga jalur publik, termasuk `pdf`, setelah berkas tersedia. Untuk sertifikat berupa gambar, isi `originalImage` dengan nama file asli sesuai kapitalisasi serta `imageSize` dan `thumbnailSize` dengan ukuran masing-masing aset. Tanpa berkas, kartu tetap menampilkan data pelatihan. Isi `verificationUrl` hanya dengan alamat resmi untuk kredensial tersebut.

Jalankan `python3 -B tests/certifications.py` dengan Chrome dan WebKit saat preview lokal berjalan. Tes membuka kartu, memeriksa navigasi keyboard, kedua bahasa, animasi, dan membandingkan isi PDF yang disajikan dengan salinan di `public/`.

## Deployment

Hosting yang dituju tetap Vercel dengan domain www.abisuryo.web.id. Gunakan perintah build `npm run build` agar prerender berjalan. Pilih direktori keluaran `dist`. Pertahankan domain, DNS, verifikasi Search Console dan integrasi Git yang ada. Setelan header berada di vercel.json. File dan direktori statis menangani seluruh rute tanpa aturan rewrite global.

Setelah pemilik menyetujui rilis, gunakan alur deployment Vercel yang sudah terhubung. Periksa halaman bahasa Inggris, URL kasus langsung, PDF, robots.txt, sitemap.xml, canonical dan respons header pada preview Vercel sebelum promosi ke produksi. Jalankan ulang Lighthouse pada URL yang diterbitkan.
