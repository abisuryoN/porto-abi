import { cv, role, socials } from './projectsData'

const skillItems = [
  { name: 'PHP', kind: 'language' },
  { name: 'JavaScript', kind: 'language' },
  { name: 'Java', kind: 'language' },
  { name: 'HTML & CSS', kind: 'language' },
  { name: 'Laravel', kind: 'framework' },
  { name: 'CodeIgniter 4', kind: 'framework' },
  { name: 'React.js', kind: 'framework' },
  { name: 'MySQL', kind: 'database' },
  { name: 'Git', kind: 'tool' },
  { name: 'GitHub', kind: 'tool' },
  { name: 'Vite', kind: 'tool' },
  { name: 'Composer', kind: 'tool' },
  { name: 'VS Code', kind: 'tool' },
  { name: 'Laragon', kind: 'tool' }
]

export const translations = {
  id: {
    nav: {
      home: 'Beranda',
      about: 'Tentang',
      education: 'Pendidikan',
      skills: 'Kemampuan',
      teaching: 'Mengajar',
      projects: 'Proyek',
      cv: 'CV',
      avatarLabel: 'Abi Suryo Negoro — Beranda',
      links: [
        { label: 'Beranda', href: '#home' },
        { label: 'Tentang', href: '#about' },
        { label: 'Proyek', href: '#projects' },
      ],
      contact: 'Kontak',
      langButton: 'ID',
      cvHref: cv,
      cvLabel: 'CV',
      menuLabel: 'Menu',
    },
    hero: {
      title: 'Abi Suryo Negoro',
      alt: 'Foto Abi Suryo Negoro',
      caption: 'Still a student, not a beginner.',
      place: 'Kalisuren, Bogor, Indonesia',
      role,
      sentence: 'Berfokus pada pengembangan aplikasi web dan sistem backend menggunakan PHP, Laravel, dan CodeIgniter 4.',
      stack: ['PHP', 'Laravel', 'CodeIgniter 4', 'MySQL', 'React', 'JavaScript'],
      ctaPrimary: 'Lihat proyek',
      ctaSecondary: 'Unduh CV',
      cvHref: cv,
      socials: [
        socials[0],
        { label: 'Email', icon: 'email', href: 'mailto:suryonegoro2006@gmail.com' },
        { label: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/6285719630624' },
        { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/abi-suryo-negoro-76b83b342/' }
      ]
    },
    about: {
      title: 'Halo, saya Abi.',
      dateLine: 'Bogor, November 2026',
      paragraphs: [
        'Saya Abi Suryo Negoro, mahasiswa semester 7 Teknik Informatika di Universitas Indraprasta PGRI (Unindra), berasal dari Kalisuren, Tajurhalang, Kabupaten Bogor.',
        'Saya memiliki ketertarikan pada pengembangan aplikasi web, khususnya backend development. Dalam proses pengembangan, saya banyak menggunakan PHP, Laravel, CodeIgniter 4, JavaScript, React.js, dan MySQL.',
        'Saya juga memiliki pengalaman mengajar Teknologi Informatika di SMA Negeri 1 Tajurhalang. Pengalaman tersebut memberikan kesempatan bagi saya untuk berbagi pengetahuan, menyampaikan materi teknologi, serta membimbing siswa dalam mempelajari dasar pengembangan web.',
        'Saat ini, saya terus mengembangkan kemampuan di bidang web development, membangun berbagai proyek seperti Sistem Informasi Absensi TAAT (Abi TAAT), dan mempelajari teknologi baru untuk menghasilkan solusi digital yang bermanfaat.',
        'Saya percaya bahwa proses belajar dan berkembang merupakan bagian penting dari perjalanan seorang developer.'
      ],
      indexLabel: 'Isi surat',
      index: ['Siapa saya', 'Fokus & teknologi', 'Pengalaman mengajar', 'Yang sedang berjalan', 'Cara saya belajar'],
      portraitAlt: `Foto profil Abi Suryo Negoro, ${role}`,
      signature: 'Abi Suryo Negoro',
      signRole: role,
      tearNote: 'Ingin membaca lebih lengkap?',
      downloadCvHref: cv,
      downloadCvLabel: 'Unduh CV',
      prevLabel: 'Halaman sebelumnya',
      nextLabel: 'Halaman berikutnya',
    },
    education: {
      title: 'Pendidikan',
      note: 'Dua fase belajar yang membentuk cara saya membangun sistem: sekolah menengah untuk fondasi logika, perguruan tinggi untuk kedalaman rekayasa.',
      facts: [
        {
          big: '2020 – 2023',
          place: 'SMAN 1 Tajurhalang · sekolah menengah',
          detail: 'Jurusan IPA · rata-rata 87,39'
        },
        {
          big: '2023 – sekarang',
          place: 'Universitas Indraprasta PGRI (Unindra) · perguruan tinggi',
          detail: 'S1 Teknik Informatika · IPK 3,32 · semester 7'
        }
      ]
    },
    skills: {
      title: 'Kemampuan',
      note: 'Teknologi yang saya pakai dalam pengembangan aplikasi dan sistem.',
      groups: {
        language: 'Bahasa pemrograman',
        framework: 'Framework',
        database: 'Basis data',
        tool: 'Perkakas'
      },
      items: skillItems
    },
    teaching: {
      title: 'Dokumentasi Mengajar',
      desc: 'Pengalaman mengajar Teknologi Informatika, kelas XI dan XII, di SMAN 1 Tajurhalang.',
      coverKicker: 'Buku dokumentasi · Pengalaman mengajar',
      coverTitle: 'Lihat dokumentasi mengajar',
      coverSub: 'Catatan visual dari pengalaman mengajar, berbagi, dan belajar bersama siswa di SMA Negeri 1 Tajurhalang.',
      coverHint: 'Klik untuk membuka buku',
      coverRange: 'Agustus — Desember 2026',
      openLabel: 'Buka buku dokumentasi',
      prevLabel: 'Halaman sebelumnya',
      nextLabel: 'Halaman berikutnya',
      backTitle: 'Terima kasih.',
      backNote: 'Kumpulan foto dari pengalaman mengajar di kelas XI dan XII, SMAN 1 Tajurhalang. Silakan balik lagi kapan saja.',
      zoomLabel: 'Perbesar foto',
      privacy: 'Dokumentasi asli digunakan atas izin publikasi.',
      photoLabel: 'Foto',
      photoAlt: {
        board: 'Abi menjelaskan diagram di papan tulis',
        indoor: 'Dokumentasi bersama siswa di ruang kelas',
        lesson: 'Suasana kegiatan belajar Informatika di kelas',
        courtyard: 'Foto kelas di lapangan sekolah',
        outdoors: 'Kebersamaan di halaman SMAN 1 Tajurhalang',
        group: 'Foto kelompok di depan gedung sekolah',
      },
      lightbox: {
        close: 'Tutup foto',
        zoomIn: 'Perbesar',
        zoomOut: 'Perkecil'
      }
    },
    projects: {
      title: 'Portofolio Proyek',
      subtitle: 'Enam aplikasi web untuk absensi sekolah, keuangan koperasi, analisis pengikut Instagram, peninjauan tugas siswa, Ruang Instruktur, dan profil perusahaan.',
      counterOf: 'dari',
      prevLabel: 'Proyek sebelumnya',
      nextLabel: 'Proyek berikutnya',
      shotAlt: 'Tangkapan layar',

    },
    cta: {
      title: 'Mari Terhubung.',
      intro: `Saya Abi Suryo Negoro, ${role} yang tertarik pada pengembangan aplikasi web dan solusi digital. Terbuka untuk peluang kerja, kolaborasi proyek, dan diskusi seputar teknologi.`,
      ask: 'Punya ide atau ingin bekerja sama? Hubungi saya melalui email atau WhatsApp.',
      email: 'Kirim Email',
      emailHref: 'mailto:suryonegoro2006@gmail.com?subject=Kolaborasi%20dan%20Peluang%20Kerja',
      whatsapp: 'WhatsApp',
      whatsappHref: 'https://wa.me/6285719630624',
    },
    footer: {
      signOff: 'Terima kasih.',
      identity: `Abi Suryo Negoro — ${role}`,
      message: 'Sudah sampai di sini — berarti Anda sudah membaca sepotong cerita saya. Kalau ada proyek atau pertanyaan, kirim surat saja.',
      address: [
        { label: 'suryonegoro2006@gmail.com', href: 'mailto:suryonegoro2006@gmail.com', icon: 'mail' },
        { label: '+62 857 1963 0624', href: 'tel:+6285719630624', icon: 'phone' },
        { label: 'Kalisuren, Tajurhalang, Bogor', href: 'https://maps.google.com/?q=Kalisuren,Tajurhalang,Bogor', icon: 'pin' }
      ],
      socials: [
        socials[0],
        { label: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/6285719630624' },
        { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/abi-suryo-negoro-76b83b342/' }
      ],
      copyright: '© 2026 Abi Suryo Negoro. Hak cipta dilindungi.',
      stampAlt: 'Foto dokumentasi kegiatan mengajar'
    },
    common: {
      chatWa: 'Chat di WhatsApp',
      rights: 'Hak cipta dilindungi.'
    }
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      education: 'Education',
      skills: 'Skills',
      teaching: 'Teaching',
      projects: 'Projects',
      cv: 'CV',
      avatarLabel: 'Abi Suryo Negoro — Home',
      links: [
        { label: 'Home', href: '#home' },
        { label: 'About', href: '#about' },
        { label: 'Projects', href: '#projects' },
      ],
      contact: 'Contact',
      langButton: 'EN',
      cvHref: cv,
      cvLabel: 'CV',
      menuLabel: 'Menu',
    },
    hero: {
      title: 'Abi Suryo Negoro',
      alt: 'Portrait of Abi Suryo Negoro',
      caption: 'Still a student, not a beginner.',
      place: 'Kalisuren, Bogor, Indonesia',
      role,
      sentence: 'Focused on building web applications and backend systems with PHP, Laravel, and CodeIgniter 4.',
      stack: ['PHP', 'Laravel', 'CodeIgniter 4', 'MySQL', 'React', 'JavaScript'],
      ctaPrimary: 'Explore Projects',
      ctaSecondary: 'Download CV',
      cvHref: cv,
      socials: [
        socials[0],
        { label: 'Email', icon: 'email', href: 'mailto:suryonegoro2006@gmail.com' },
        { label: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/6285719630624' },
        { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/abi-suryo-negoro-76b83b342/' }
      ]
    },
    about: {
      title: 'Hello, I\'m Abi.',
      dateLine: 'Bogor, November 2026',
      paragraphs: [
        'I am Abi Suryo Negoro, a 7th-semester Informatics Engineering student at Universitas Indraprasta PGRI (Unindra), originally from Kalisuren, Tajurhalang, Bogor Regency.',
        'I am drawn to web application development, especially backend development. In practice that means PHP, Laravel, CodeIgniter 4, JavaScript, React.js, and MySQL.',
        'I also have experience teaching Informatics Technology at SMA Negeri 1 Tajurhalang. That gave me the chance to share what I know, explain technology to a class, and guide students through the basics of web development.',
        'Right now I keep developing my web development skills, building projects such as the TAAT School Attendance Information System (Abi TAAT), and learning new technologies to produce digital solutions that are actually useful.',
        'I believe learning and improving are an essential part of the journey of a developer.'
      ],
      indexLabel: 'In this letter',
      index: ['Who I am', 'Focus & tools', 'Teaching experience', 'What I am building', 'How I learn'],
      portraitAlt: `Profile photo of Abi Suryo Negoro, ${role}`,
      signature: 'Abi Suryo Negoro',
      signRole: role,
      tearNote: 'Want the long version?',
      downloadCvHref: cv,
      downloadCvLabel: 'Download CV',
      prevLabel: 'Previous page',
      nextLabel: 'Next page',
    },
    education: {
      title: 'Education',
      note: 'Two learning phases that shaped how I build systems: high school for logical foundations, university for engineering depth.',
      facts: [
        {
          big: '2020 – 2023',
          place: 'SMAN 1 Tajurhalang · high school',
          detail: 'Science track · average 87.39'
        },
        {
          big: '2023 – present',
          place: 'Universitas Indraprasta PGRI (Unindra) · university',
          detail: 'BSc Informatics · GPA 3.32 · semester 7'
        }
      ]
    },
    skills: {
      title: 'Skills',
      note: 'The technologies I use to build applications and systems.',
      groups: {
        language: 'Programming languages',
        framework: 'Frameworks',
        database: 'Database',
        tool: 'Development tools'
      },
      items: skillItems
    },
    teaching: {
      title: 'Teaching Documentation',
      desc: 'Teaching experience: Informatics Technology, grades XI & XII, SMAN 1 Tajurhalang.',
      coverKicker: 'Documentation book · Teaching experience',
      coverTitle: 'See the teaching documentation',
      coverSub: 'A visual record of teaching, sharing, and learning with students at SMA Negeri 1 Tajurhalang.',
      coverHint: 'Click to open the book',
      coverRange: 'August — December 2026',
      openLabel: 'Open the documentation book',
      prevLabel: 'Previous page',
      nextLabel: 'Next page',
      backTitle: 'Thank you.',
      backNote: 'Photographs from teaching grades XI and XII at SMAN 1 Tajurhalang. Come back and turn through them any time.',
      zoomLabel: 'Enlarge photo',
      privacy: 'Original photos displayed with publication permission.',
      photoLabel: 'Photo',
      photoAlt: {
        board: 'Abi explaining a diagram on the whiteboard',
        indoor: 'Class group photo in the classroom',
        lesson: 'Informatics lesson in progress',
        courtyard: 'Class photo on the school court',
        outdoors: 'Group photo in the SMAN 1 Tajurhalang courtyard',
        group: 'Group photo outside the school building',
      },
      lightbox: {
        close: 'Close photo',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out'
      }
    },
    projects: {
      title: 'Project Portfolio',
      subtitle: 'Six projects covering school attendance, cooperative finance, follower analysis, assignment review an instructor platform and a company profile.',
      counterOf: 'of',
      prevLabel: 'Previous project',
      nextLabel: 'Next project',
      shotAlt: 'Screenshot of',

    },
    cta: {
      title: 'Let\'s connect.',
      intro: `I am Abi Suryo Negoro, a ${role} interested in web applications and digital solutions. Open to job opportunities, project collaborations, and conversations about technology.`,
      ask: 'Have an idea, or want to work together? Reach me by email or WhatsApp.',
      email: 'Send Email',
      emailHref: 'mailto:suryonegoro2006@gmail.com?subject=Kolaborasi%20dan%20Peluang%20Kerja',
      whatsapp: 'WhatsApp',
      whatsappHref: 'https://wa.me/6285719630624',
    },
    footer: {
      signOff: 'Thank you.',
      identity: `Abi Suryo Negoro — ${role}`,
      message: 'You made it this far — meaning you\'ve read a slice of my story. If there\'s a project or question, just send a note.',
      address: [
        { label: 'suryonegoro2006@gmail.com', href: 'mailto:suryonegoro2006@gmail.com', icon: 'mail' },
        { label: '+62 857 1963 0624', href: 'tel:+6285719630624', icon: 'phone' },
        { label: 'Kalisuren, Tajurhalang, Bogor', href: 'https://maps.google.com/?q=Kalisuren,Tajurhalang,Bogor', icon: 'pin' }
      ],
      socials: [
        socials[0],
        { label: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/6285719630624' },
        { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/abi-suryo-negoro-76b83b342/' }
      ],
      copyright: '© 2026 Abi Suryo Negoro. All rights reserved.',
      stampAlt: 'Documentation photo from the teaching period'
    },
    common: {
      chatWa: 'Chat on WhatsApp',
      rights: 'All rights reserved.'
    }
  }
};
