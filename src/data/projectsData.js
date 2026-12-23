export const name = 'Abi Suryo Negoro'
export const role = 'Junior Backend Developer'
export const cv = '/images/cv/CV%20ABI%20SURYO%20NEGORO.pdf?v=20261219'
export const github = 'https://github.com/abisuryoN'
export const email = 'suryonegoro2006@gmail.com'
export const socials = {
  github: { label: 'GitHub', icon: 'github', href: github },
  linkedin: { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/abisuryonegoro/' },
  email: { label: 'Email', icon: 'email', href: 'mailto:' + email },
  whatsapp: { label: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/6285719630624' },
}

export function projects(en) {
  const restricted = en ? 'Online · Sign-in required' : 'Daring · Akses terbatas'
  const live = en ? 'Public website' : 'Situs publik'
  return [
    {
      slug: 'taat', short: 'TAAT',
      title: en ? 'TAAT School Attendance' : 'Sistem Informasi Absensi TAAT',
      status: restricted, login: true, demo: 'https://absensitaat.insomnia247.nl/',
      stack: 'Laravel 13, PHP, MySQL, Blade, Bootstrap',
      summary: en ? 'A rotating QR code and a distance check record arrival at school. Teachers take a separate register for each lesson.'
        : 'QR dinamis dan pemeriksaan jarak mencatat kedatangan di sekolah. Guru mengisi presensi terpisah untuk setiap pelajaran.',
      work: en ? 'I built the gate and subject attendance flows, student and class management, and attendance reports.'
        : 'Saya mengembangkan presensi gerbang dan mata pelajaran, pengelolaan siswa dan kelas, serta rekap kehadiran.',
      alt: en ? 'TAAT dashboard with a weekly attendance chart' : 'Dasbor TAAT dengan grafik tren kehadiran mingguan',
    },
    {
      slug: 'ras', short: 'RAS',
      title: en ? 'RAS Cooperative Finance' : 'Sistem Keuangan Koperasi RAS',
      status: restricted, login: true, demo: 'https://rayaabadisaudara.com/',
      stack: 'CodeIgniter 4, PHP, MySQL, Bootstrap, Chart.js',
      summary: en ? 'A ledger for member savings, loan schedules and investment activity, with reports on cash flow and overdue payments.'
        : 'Pencatatan simpanan, jadwal angsuran, dan investasi anggota koperasi dengan laporan arus kas dan tunggakan.',
      work: en ? 'I designed the MySQL tables and built transaction screens, reporting and the responsive interface.'
        : 'Saya merancang tabel MySQL, membangun fitur transaksi dan pelaporan, serta mengembangkan antarmuka responsif.',
      alt: en ? 'RAS dashboard showing outstanding principal and monthly arrears' : 'Dasbor RAS berisi pokok tunggakan dan tren angsuran bulanan',
    },
    {
      slug: 'followcheck', short: 'FollowCheck', title: 'FollowCheck',
      stack: 'React, JavaScript, JSZip, IndexedDB, PHP, MySQL',
      status: live, demo: 'https://followcheck.insomnia247.nl/',
      summary: en ? 'Compare Instagram follower lists from an exported ZIP file in the browser, without signing in to Instagram.'
        : 'Bandingkan daftar pengikut dan akun yang diikuti dari arsip ZIP di browser tanpa masuk ke Instagram.',
      work: en ? 'I built the ZIP parser, account comparison and CSV export, and connected the feedback form to a PHP API.'
        : 'Saya mengembangkan pembaca ZIP, perbandingan akun, ekspor CSV, dan integrasi formulir umpan balik dengan API PHP.',
      alt: en ? 'FollowCheck comparison of mutual and one-way follows in demo mode' : 'Hasil perbandingan pengikut timbal balik dan satu arah dalam mode demo FollowCheck',
    },
    {
      slug: 'lms', short: 'LMS', title: 'LMS SMAN 1',
      status: en ? 'Public source · No verified demo' : 'Kode publik · Demo belum terverifikasi',
      repo: github + '/lms-sman1', stack: 'Laravel 13, Blade, PHP, Tesseract OCR, SQL',
      summary: en ? 'An assignment review tool that extracts text from files and ranks pairs of answers by cosine similarity for a teacher to review.'
        : 'Sistem tugas yang mengekstrak teks dari dokumen dan mengurutkan pasangan jawaban berdasarkan cosine similarity untuk ditinjau guru.',
      work: en ? 'I connected file extraction, background comparison jobs and the teacher review screen.'
        : 'Saya menghubungkan ekstraksi teks, pemrosesan kemiripan di latar belakang, dan halaman peninjauan guru.',
      alt: en ? 'Teacher review table with pairs of sample answers and similarity scores' : 'Tabel perbandingan jawaban demo dan skor kemiripan di halaman guru',
    },
    {
      slug: 'afbenesia', short: 'Ruang Instruktur',
      title: 'Ruang Instruktur — Afbenesia',
      status: en ? 'Private repository · Restricted access' : 'Repositori privat · Akses terbatas',
      repo: github + '/umkmprd2', stack: 'Laravel, PHP, MySQL, Blade, Vite',
      summary: en ? 'A Laravel application for managing instructor profiles, competencies, mentor classes and learning sessions.'
        : 'Aplikasi Laravel untuk mengelola profil instruktur, kompetensi, kelas mentor, dan kegiatan belajar.',
      work: en ? 'I wrote CRUD functions in Laravel and MySQL migrations and seeders. I also tested features, traced bugs and helped the team deploy the app.'
        : 'Saya menulis fungsi CRUD di Laravel serta migration dan seeder MySQL. Saya juga menguji fitur, melacak bug, dan membantu tim saat deployment.',
      alt: en ? 'Illustrative instructor home screen recreated from the Blade interface with demo data' : 'Pratinjau ilustratif beranda instruktur dari antarmuka Blade dengan data demo',
    },
    {
      slug: 'profil-ras', short: en ? 'RAS profile' : 'Profil RAS',
      title: en ? 'RAS Cooperative Profile' : 'Company Profile Koperasi RAS',
      status: live, demo: 'https://koperasi-ras.netlify.app/', stack: 'HTML, CSS, Bootstrap 5, JavaScript',
      summary: en ? 'A public introduction to the cooperative, its services and activities, separate from its financial portal.'
        : 'Situs pengenalan koperasi, layanan, dan kegiatan yang dapat dibaca tanpa akses ke portal keuangan.',
      work: en ? 'I built the responsive company profile and organised the service and contact sections.'
        : 'Saya membuat situs profil responsif dan menyusun informasi layanan serta kontak.',
      alt: en ? 'Public home page of Koperasi Raya Abadi Saudara' : 'Halaman utama situs publik Koperasi Raya Abadi Saudara',
    },
  ]
}

export const pathFor = (en, slug) => (en ? '/en/' : '/') + (slug ? 'projects/' + slug + '/' : '')
export const screen = project => '/images/projects/' + project.slug + '.webp'
