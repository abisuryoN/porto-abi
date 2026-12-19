// Rows in the diagrams describe separate flows or relationships, not a complete schema.
export function cases(en) {
  return {
    taat: {
      problem: en ? 'A student can arrive at the gate and still miss a lesson. A single daily attendance flag cannot answer both questions.'
        : 'Siswa yang masuk gerbang belum tentu hadir di setiap pelajaran. Satu tanda hadir harian tidak cukup untuk menjawab keduanya.',
      solution: en ? 'The gate records one arrival per student and day. For a lesson, the teacher opens a register tied to the schedule and date.'
        : 'Gerbang mencatat satu kedatangan per siswa per hari. Untuk pelajaran, guru membuka daftar hadir berdasarkan jadwal dan tanggal.',
      features: en ? ['A single-use QR token with a 30-second lifetime', 'Location checks against the school radius', 'Teacher, class and student records', 'Lesson registers and attendance reports']
        : ['Token QR sekali pakai dengan masa berlaku 30 detik', 'Validasi posisi terhadap radius sekolah', 'Data guru, kelas, dan siswa', 'Presensi per pelajaran dan rekap kehadiran'],
      flows: [['QrTokenService', 'QR', 'AttendanceGateService', 'MySQL'], ['Blade', 'AttendanceSubjectService', 'MySQL']],
      db: [['students','qr_tokens','student_id'],['students','attendance_gates','student_id'],['schedules','attendance_subjects','schedule_id'],['attendance_subjects','attendance_subject_details','attendance_subject_id'],['students','attendance_subject_details','student_id']],
      schema: en ? 'One register per schedule and date. Each detail row joins one student to that register. Gate attendance has its own unique student and date pair.'
        : 'Satu jadwal dan tanggal hanya memiliki satu daftar presensi. Setiap detail menghubungkan seorang siswa dengan daftar itu. Tabel gerbang memiliki kunci unik tersendiri untuk siswa dan tanggal.',
      challenge: en ? 'A second scan can arrive while the first is being processed. GPS also reports a point, while the acceptance rule is a distance in metres.'
        : 'Pemindaian kedua bisa masuk saat pemindaian pertama masih diproses. GPS juga memberikan koordinat, sementara aturan sekolah menggunakan jarak dalam meter.',
      decision: en ? 'The gate service calculates distance with the Haversine formula and compares it with a configurable radius. It records the scan in a database transaction.'
        : 'Gerbang memakai rumus Haversine untuk mengecek apakah siswa berada dalam radius yang diatur sekolah. Setiap pemindaian dicatat dalam transaksi database.',
      security: en ? 'Issuing a new token invalidates unused older tokens. The scanner checks expiry and previous use. Route middleware checks sign-in, account status and role.'
        : 'Pembuatan token baru membatalkan token lama. Pemindai memeriksa kedaluwarsa dan riwayat pemakaian. Middleware memeriksa sesi, status akun, dan peran.',
      tests: en ? 'The repository includes feature tests for the attendance gate, role dashboards and academic calendar. The full suite was not rerun for this case study.'
        : 'Repositori memuat uji fitur gerbang, dasbor per peran, dan kalender akademik. Seluruh rangkaian tes belum dijalankan ulang untuk studi ini.',
      deployment: en ? 'The public URL reaches a sign-in page. Access to school records requires an account.' : 'Alamat publik membuka halaman masuk. Data sekolah memerlukan akun.',
      outcome: en ? 'Teachers can distinguish school arrival from lesson attendance. The number of active users has not been verified.'
        : 'Guru dapat membedakan kehadiran di sekolah dan kehadiran di kelas. Jumlah pengguna aktif belum terverifikasi.',
    },
    ras: {
      problem: en ? 'A loan balance alone cannot show which instalment is due or how a repayment affects the cash report.'
        : 'Saldo pinjaman saja tidak menjelaskan angsuran mana yang jatuh tempo atau bagaimana pembayaran masuk ke laporan kas.',
      solution: en ? 'A loan has a schedule of instalments. The panel brings together these records, savings and investment activity for reporting.'
        : 'Setiap pinjaman memiliki rincian angsuran. Panel menyatukan data tersebut dengan simpanan dan investasi untuk pelaporan.',
      features: en ? ['Member savings and withdrawals','Instalments, overdue amounts and fines','Investment records','Cash flow, balance sheet and income reports']
        : ['Simpanan dan penarikan anggota','Angsuran, tunggakan, dan denda','Pencatatan investasi','Laporan arus kas, neraca, dan laba rugi'],
      flows: [['Bootstrap','AuthFilters','PanelController','MySQL'],['MySQL','PanelController','Chart.js']],
      db: [['anggota','simpanan','anggota_id'],['anggota','peminjaman','anggota_id'],['peminjaman','peminjamandetail','peminjaman_id'],['users','investor','user_id']],
      schema: en ? 'These links reflect joins in the query builder. A payment detail points to its loan. Income records can identify a source by ref_type and ref_id.'
        : 'Relasi ini mengikuti join pada query builder. Setiap detail merujuk ke pinjaman induknya. Pemasukan dapat menunjuk sumbernya melalui ref_type dan ref_id.',
      challenge: en ? 'Posting an instalment changes multiple records. A partially saved payment could leave the detail and the ledger out of sync.'
        : 'Pembayaran angsuran mengubah beberapa catatan. Jika hanya sebagian tersimpan, rincian pinjaman dan catatan kas bisa berbeda.',
      decision: en ? 'The instalment payment handler uses a database transaction. The dashboard groups overdue amounts by month for the trend chart.'
        : 'Pembayaran angsuran memakai transaksi database. Dasbor merangkum tunggakan per bulan dalam grafik tren.',
      security: en ? 'The application verifies password hashes and uses a session filter on panel routes. All figures shown here are synthetic.'
        : 'Aplikasi memverifikasi hash kata sandi dan memeriksa sesi pada rute panel. Seluruh nominal yang tampil di sini adalah data sintetis.',
      tests: en ? 'My work included functional checks of the web interface. I also rendered the arrears view with sample figures. This does not certify accounting accuracy.'
        : 'Saya melakukan pengujian fungsional antarmuka dan menampilkan halaman tunggakan dengan nominal contoh. Akurasi akuntansi belum diaudit.',
      deployment: en ? 'The cooperative domain serves a sign-in page. The financial panel is restricted.' : 'Domain koperasi membuka halaman masuk. Panel keuangan memerlukan hak akses.',
      outcome: en ? 'The panel shows outstanding principal, current fines and a monthly arrears trend in the same view.'
        : 'Panel menampilkan pokok tunggakan, denda aktual, dan tren tunggakan bulanan dalam satu tampilan.',
    },
    followcheck: {
      problem: en ? 'Instagram exports can split followers across several JSON files. Reading only the first file would mark some mutual follows as one-way.'
        : 'Ekspor Instagram dapat membagi daftar pengikut ke beberapa berkas JSON. Membaca satu berkas saja bisa membuat hubungan timbal balik tampak satu arah.',
      solution: en ? 'The browser opens the ZIP, combines the lists and compares normalised usernames. A separate API receives feedback.'
        : 'Browser membuka ZIP, menggabungkan daftar, dan membandingkan nama pengguna yang sudah dinormalisasi. API terpisah menerima umpan balik.',
      features: en ? ['Multi-file ZIP parsing', 'Mutual and one-way lists', 'Local session recovery and CSV export', 'Feedback and administrator panel']
        : ['Pembacaan ZIP dengan banyak berkas','Daftar timbal balik dan satu arah','Pemulihan sesi lokal dan ekspor CSV','Umpan balik dan panel admin'],
      flows: [['ZIP','JSZip','Set','IndexedDB'],['React','PHP API','MySQL']],
      db: [['IndexedDB','analysis_session','key'],['MySQL','feedback','session_id'],['MySQL','admins','username']],
      independent: true,
      schema: en ? 'Storage map. IndexedDB holds the local analysis. The two independent MySQL tables have unique session_id and username values respectively. There is no foreign key between them.'
        : 'Peta penyimpanan. IndexedDB menyimpan hasil lokal. Dua tabel MySQL berdiri sendiri dengan kunci unik session_id dan username. Tidak ada foreign key di antara keduanya.',
      challenge: en ? 'The same account can appear in more than one file or with different capitalisation. An export also describes a single moment in time.'
        : 'Satu akun dapat muncul dalam beberapa berkas atau dengan variasi huruf kapital. Ekspor juga hanya menggambarkan satu waktu pengambilan data.',
      decision: en ? 'The parser removes duplicates before comparing two sets. Checking membership in a Set avoids rescanning the full follower list for each account.'
        : 'Parser menghapus duplikat sebelum membandingkan dua himpunan. Pencarian dengan Set menghindari pemindaian ulang seluruh daftar untuk setiap akun.',
      security: en ? 'The archive is processed on the device. The feedback API receives a session ID, rating and comment. It checks the rating and uses prepared statements. Clear the session on shared devices.'
        : 'Arsip diolah di perangkat. API umpan balik menerima ID sesi, nilai, dan komentar. API memeriksa rentang nilai dan memakai prepared statement. Hapus sesi pada perangkat bersama.',
      tests: en ? 'All 29 local parser and comparison checks passed. A separate multi-file ZIP test also passed. The backend API suite was not run.'
        : 'Sebanyak 29 pemeriksaan lokal parser dan perbandingan lulus. Uji ZIP dengan beberapa daftar pengikut juga lulus. Tes API backend belum dijalankan.',
      deployment: en ? 'The GitHub Actions workflow runs lint, tests and a Vite build before transfer to Insomnia247. The public site offers a demo dataset.'
        : 'Alur GitHub Actions menjalankan lint, tes, dan build Vite sebelum transfer ke Insomnia247. Situs publik menyediakan data demo.',
      outcome: en ? 'The demo separates mutual follows and both one-way lists. Users can export the selected group as CSV.'
        : 'Mode demo memisahkan hubungan timbal balik dan dua kelompok satu arah. Pengguna bisa mengunduh kelompok yang dipilih sebagai CSV.',
    },
    lms: {
      problem: en ? 'A teacher reviewing a class must consider many pairs of answers. Scanned submissions add another obstacle because the text is embedded in an image.'
        : 'Guru harus memeriksa banyak pasangan jawaban dalam satu kelas. Pada dokumen hasil pindai, teks juga masih berupa gambar.',
      solution: en ? 'Extract the text, compare the answers in a queued job and order the pairs so a teacher can review the closest matches first.'
        : 'Sistem mengekstrak teks dan membandingkan jawaban dalam antrean pekerjaan. Guru bisa memeriksa pasangan yang paling mirip terlebih dahulu.',
      features: en ? ['Assignments and student submissions', 'Document extraction and OCR', 'Pairwise cosine similarity', 'Status polling and teacher review']
        : ['Tugas dan pengumpulan jawaban','Ekstraksi dokumen dan OCR','Cosine similarity antarpasangan','Pengecekan status dan telaah guru'],
      flows: [['OcrService','jawaban_tugas'],['SimilarityController','CheckAssignmentSimilarityJob','CosineSimilarityService','similarity_results']],
      db: [['tugas','jawaban_tugas','tugas_id'],['siswa','jawaban_tugas','siswa_id'],['jawaban_tugas','similarity_results','jawaban_1_id'],['jawaban_tugas','similarity_results','jawaban_2_id']],
      schema: en ? 'Each result belongs to one assignment and references two submissions. The score and status are stored together.'
        : 'Setiap hasil terhubung dengan satu tugas dan dua jawaban yang dibandingkan. Skor dan status disimpan bersama.',
      challenge: en ? 'A class with n answers has n(n−1)/2 possible pairs. Common words can dominate the result, and an empty vector makes division undefined.'
        : 'Sebanyak n jawaban membentuk n(n−1)/2 pasangan. Kata umum bisa mendominasi hasil, sedangkan vektor kosong bisa menyebabkan pembagian dengan nol.',
      decision: en ? 'The service removes common words and builds term frequency vectors. It returns zero for an empty vector. A job separates the calculation from the request to start it.'
        : 'Layanan menyaring kata umum dan membuat vektor frekuensi kata. Vektor kosong menghasilkan skor nol. Job memisahkan perhitungan dari permintaan awal.',
      security: en ? 'Role middleware restricts teacher routes. The controller also checks assignment ownership before showing results, files or OCR text.'
        : 'Middleware membatasi rute guru. Controller juga memeriksa kepemilikan tugas sebelum menampilkan hasil, berkas, atau teks OCR.',
      tests: en ? 'Local checks on the PHP service returned 100 for the same terms in a different order, 0 for disjoint terms and 0 for empty input. OCR and the queue were not tested end to end.'
        : 'Uji lokal layanan PHP menghasilkan 100 untuk kata sama dengan urutan berbeda, 0 untuk kata berbeda, dan 0 untuk input kosong. OCR dan antrean belum diuji dari awal hingga akhir.',
      deployment: en ? 'Public source. Running OCR requires the relevant document tools and Tesseract. Asynchronous jobs need a queue worker. No live installation has been verified.'
        : 'Kode tersedia untuk publik. OCR memerlukan alat pembaca dokumen dan Tesseract. Pemrosesan asinkron memerlukan worker antrean. Instalasi daring belum terverifikasi.',
      outcome: en ? 'Teachers get a ranked review list and can open the original work. Similarity alone cannot establish plagiarism.'
        : 'Guru mendapat daftar prioritas dan bisa membuka dokumen asli. Skor kemiripan saja tidak cukup untuk menyimpulkan plagiarisme.',
    },
    afbenesia: {
      problem: en ? 'Instructor profiles, competencies and mentor class sessions need consistent records across the workspace.' : 'Profil instruktur, kompetensi, dan sesi kelas mentor perlu dikelola dalam alur yang saling terhubung.',
      solution: en ? 'A Laravel workspace organises instructor activities and mentor classes with role-protected routes and MySQL persistence.' : 'Ruang kerja Laravel mengelola kegiatan instruktur dan kelas mentor melalui rute berbasis peran serta penyimpanan MySQL.',
      features: en ? ['Instructor dashboard', 'Competency matrix and supporting evidence', 'Mentor classes and session records', 'Microteaching workflow'] : ['Beranda instruktur', 'Matriks kompetensi dan bukti pendukung', 'Kelas mentor dan catatan sesi', 'Alur microteaching'],
      flows: [['Browser / Blade', 'Laravel routes + middleware', 'Controllers / Services', 'Eloquent / MySQL'], ['Vite / Node.js', 'Ubuntu VPS', 'Nginx + PHP-FPM']],
      db: [['users','profil_instruktur','user_id','1'],['users','kelas_mentor','mentor_id'],['kelas_mentor','kelas_mentor_pertemuan','kelas_mentor_id'],['profil_instruktur','batch_kelas','instruktur_id'],['batch_kelas','sesi','batch_id']],
      schema: en ? 'Migrations link instructor profiles to users, mentor classes to mentor users, and class meetings to mentor classes. A separate batch and session model connects through instructor profiles. The diagram shows selected verified relationships.' : 'Migration menghubungkan profil instruktur ke pengguna, kelas mentor ke pengguna mentor, dan pertemuan ke kelas mentor. Model batch dan sesi yang terpisah terhubung melalui profil instruktur. Diagram ini hanya menampilkan relasi pilihan yang terverifikasi.',
      challenge: en ? 'Changing instructor and class workflows requires coordinated schema changes and careful deployment.' : 'Perubahan alur instruktur dan kelas menuntut penyesuaian skema database serta deployment yang terkoordinasi.',
      decision: en ? 'Versioned migrations and seeders support repeatable schema setup. Composer manages PHP dependencies and Vite builds frontend assets.' : 'Migration dan seeder berversi membantu penyiapan skema yang konsisten. Composer mengelola dependensi PHP dan Vite membangun aset frontend.',
      security: en ? 'Private repository. Routes use session authentication, role middleware and throttling for login and registration. No internal configuration or operational data is displayed.' : 'Repositori privat. Rute memakai autentikasi sesi, middleware peran, dan pembatasan permintaan untuk login serta registrasi. Konfigurasi dan data internal tidak ditampilkan.',
      tests: en ? 'Source, migrations and routes were inspected. No claim about production user counts or a passing full test suite is made.' : 'Source, migration, dan rute diperiksa. Jumlah pengguna produksi dan hasil seluruh rangkaian tes belum dapat diklaim.',
      deployment: en ? 'Deployed to an Ubuntu VPS with Nginx, PHP-FPM, virtual host, permissions and environment configuration.' : 'Deployment pada VPS Ubuntu menggunakan Nginx, PHP-FPM, virtual host, permission, dan konfigurasi environment.',
      outcome: en ? 'The workspace brings instructor activities and mentor class management into one application. The public image is an illustrative local preview with synthetic data.' : 'Kegiatan instruktur dan pengelolaan kelas mentor berada dalam satu aplikasi. Gambar publik merupakan pratinjau ilustratif lokal dengan data sintetis.',
    },
    'profil-ras': {
      problem: en ? 'Visitors need a way to read about the cooperative without an account.' : 'Calon anggota perlu mengenal koperasi tanpa membuat akun.',
      solution: en ? 'One public page brings together the profile, services, gallery and contact information.' : 'Satu halaman publik menyatukan profil, layanan, galeri, dan kontak.',
      features: en ? ['Section links', 'Service information', 'Gallery and contact section'] : ['Navigasi antarbagian','Informasi layanan','Galeri dan kontak'],
      flows: [['Netlify','HTML','Bootstrap 5 + JavaScript']],
      schema: en ? 'The public page renders its content from HTML. No database schema could be verified for this version, so no ERD is shown.'
        : 'Halaman publik menyajikan isi dari HTML. Skema database untuk versi ini tidak dapat diverifikasi sehingga ERD tidak ditampilkan.',
      challenge: en ? 'Long institutional pages are hard to browse on a phone.' : 'Informasi kelembagaan yang panjang sulit ditelusuri di layar ponsel.',
      decision: en ? 'Section anchors and a responsive Bootstrap layout keep services within reach.' : 'Tautan ke bagian halaman dan tata letak Bootstrap responsif memudahkan pembaca mencari layanan.',
      security: en ? 'The profile is separate from the panel that handles financial records.' : 'Profil publik terpisah dari panel yang mengelola catatan keuangan.',
      tests: en ? 'I checked responsive behaviour during development. A public request also returned the cooperative home page.' : 'Saya memeriksa responsivitas saat pengembangan. Permintaan publik juga mengembalikan beranda koperasi.',
      deployment: en ? 'The public page is hosted on Netlify.' : 'Halaman publik dihosting di Netlify.',
      outcome: en ? 'Visitors can read about the cooperative and find its contact channels without signing in.' : 'Pembaca dapat mengenal koperasi dan menemukan kontak tanpa masuk ke sistem.',
    },
  }
}
