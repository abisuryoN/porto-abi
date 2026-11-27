import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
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
      langButton: 'ID',
      cvHref: '/images/cv/CV ABI SURYO NEGORO.pdf',
      cvLabel: 'CV',
      menuLabel: 'Menu',
      closeLabel: 'Tutup',
    },
    hero: {
      title: 'Abi Suryo Negoro',
      alt: 'Foto Abi Suryo Negoro',
      caption: 'Bekerja di sisi server, merakit antarmuka di sisi klien.',
      place: 'Bogor, Indonesia',
      role: 'Backend Developer & Web Developer',
      sentence: 'Berfokus pada pengembangan aplikasi web dan sistem backend menggunakan PHP, Laravel, dan CodeIgniter 4.',
      facts: [
        { label: 'Sekarang', value: 'Membangun proyek web dan sistem backend' },
        { label: 'Kuliah', value: 'S1 Teknik Informatika, semester 7, IPK 3,32' }
      ],
      stack: ['PHP', 'Laravel', 'CodeIgniter 4', 'MySQL', 'React', 'JavaScript'],
      ctaPrimary: 'Lihat proyek',
      ctaSecondary: 'Unduh CV',
      cvHref: '/images/cv/CV ABI SURYO NEGORO.pdf',
      socials: [
        { label: 'Email', icon: 'email', href: 'mailto:suryonegoro2006@gmail.com' },
        { label: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/6285719630624' },
        { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/abi-suryo-negoro-76b83b342/' }
      ]
    },
    about: {
      title: 'Halo, saya Abi.',
      dateLine: 'Bogor, November 2026',
      paragraphs: [
        'Saya Abi Suryo Negoro, mahasiswa semester 7 Teknik Informatika di Universitas Indraprasta PGRI.',
        'Saya memiliki ketertarikan pada pengembangan aplikasi web, khususnya backend development. Dalam proses pengembangan, saya banyak menggunakan PHP, Laravel, CodeIgniter 4, JavaScript, React.js, dan MySQL.',
        'Saya juga memiliki pengalaman mengajar Teknologi Informatika di SMA Negeri 1 Tajurhalang. Pengalaman tersebut memberikan kesempatan bagi saya untuk berbagi pengetahuan, menyampaikan materi teknologi, serta membimbing siswa dalam mempelajari dasar pengembangan web.',
        'Saat ini, saya terus mengembangkan kemampuan di bidang web development, membangun berbagai proyek, dan mempelajari teknologi baru untuk menghasilkan solusi digital yang bermanfaat.',
        'Saya percaya bahwa proses belajar dan berkembang merupakan bagian penting dari perjalanan seorang developer.'
      ],
      indexLabel: 'Isi surat',
      index: ['Siapa saya', 'Fokus & teknologi', 'Pengalaman mengajar', 'Yang sedang berjalan', 'Cara saya belajar'],
      portraitAlt: 'Foto profil Abi Suryo Negoro',
      signature: 'Abi Suryo Negoro',
      signRole: 'Backend Developer & Web Developer',
      tearNote: 'Ingin membaca lebih lengkap?',
      downloadCvHref: '/images/cv/CV ABI SURYO NEGORO.pdf',
      downloadCvLabel: 'Unduh CV',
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
          place: 'Universitas Indraprasta PGRI · perguruan tinggi',
          detail: 'S1 Teknik Informatika · IPK 3,32 · semester 7'
        }
      ]
    },
    skills: {
      title: 'Kemampuan',
      note: 'Teknologi yang dipakai sehari-hari, dan jenisnya masing-masing.',
      columns: { tech: 'Teknologi', kind: 'Jenis' },
      kinds: {
        language: 'Bahasa pemrograman',
        framework: 'Framework',
        database: 'Basis data',
        tool: 'Perkakas'
      },
      items: [
        { name: 'PHP', kind: 'language' },
        { name: 'JavaScript', kind: 'language' },
        { name: 'HTML & CSS', kind: 'language' },
        { name: 'Laravel', kind: 'framework' },
        { name: 'CodeIgniter 4', kind: 'framework' },
        { name: 'React.js', kind: 'framework' },
        { name: 'MySQL', kind: 'database' },
        { name: 'Git', kind: 'tool' },
        { name: 'GitHub', kind: 'tool' },
        { name: 'VS Code', kind: 'tool' },
        { name: 'Laragon', kind: 'tool' }
      ]
    },
    teaching: {
      title: 'Dokumentasi Mengajar',
      desc: 'Pengalaman mengajar Teknologi Informatika, kelas XI dan XII, di SMAN 1 Tajurhalang.',
      coverKicker: 'Buku dokumentasi · Pengalaman mengajar',
      coverTitle: 'Lihat dokumentasi mengajar',
      coverSub: 'Catatan visual dari pengalaman mengajar, berbagi, dan belajar bersama siswa di SMA Negeri 1 Tajurhalang.',
      coverHint: 'Klik untuk membuka buku',
      coverRange: 'Agustus — November 2026',
      openLabel: 'Buka buku dokumentasi',
      prevLabel: 'Halaman sebelumnya',
      nextLabel: 'Halaman berikutnya',
      backTitle: 'Terima kasih.',
      backNote: 'Empat catatan dari pengalaman mengajar di kelas XI dan XII, SMAN 1 Tajurhalang. Silakan balik lagi kapan saja.',
      tiles: [
        { 
          values: ['Kelas XII', 'HTML & CSS', '24 siswa', 'Praktikum'],
          datePlace: ['Agustus 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Foto: Abi Suryo Negoro'
        },
        { 
          values: ['Kelas XI', 'JavaScript Dasar', '28 siswa', 'Praktikum'],
          datePlace: ['September 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Foto: Abi Suryo Negoro'
        },
        { 
          values: ['Kelas XII', 'Pemrograman Web', '24 siswa', 'Proyek Akhir'],
          datePlace: ['Oktober 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Foto: Abi Suryo Negoro'
        },
        { 
          values: ['Kelas XI', 'Struktur Data', '28 siswa', 'Latihan'],
          datePlace: ['November 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Foto: Abi Suryo Negoro'
        }
      ]
    },
    projects: {
      title: 'Portofolio Proyek',
      subtitle: 'Lima sistem yang dibangun dan di-deploy: absensi sekolah, analisis media sosial, keuangan koperasi, profil perusahaan, dan layanan jasa.',
      demo: 'Live Demo',
      counterOf: 'dari',
      prevLabel: 'Proyek sebelumnya',
      nextLabel: 'Proyek berikutnya',
      shotAlt: 'Tangkapan layar',
      items: [
        {
          title: 'Sistem Informasi Absensi TAAT',
          shortDesc: 'Aplikasi sistem informasi absensi sekolah untuk pengelolaan data kehadiran siswa secara digital.',
          fullDesc: 'Aplikasi sistem informasi absensi sekolah yang dikembangkan untuk membantu pengelolaan data kehadiran siswa dan aktivitas administrasi sekolah secara digital. Sistem ini menyediakan pengelolaan data siswa, guru, kelas, serta pencatatan dan pemantauan kehadiran.'
        },
        {
          title: 'FollowCheck – Instagram Follower Analyzer',
          shortDesc: 'Aplikasi web untuk menganalisis hubungan followers dan following Instagram.',
          fullDesc: 'Aplikasi web untuk menganalisis hubungan followers dan following Instagram berdasarkan data ekspor resmi Instagram. Membantu pengguna mengetahui akun yang tidak mengikuti kembali, akun yang saling mengikuti, serta melakukan analisis data followers dan following dengan lebih mudah.'
        },
        {
          title: 'Sistem Keuangan Koperasi RAS',
          shortDesc: 'Sistem manajemen keuangan untuk pencatatan simpan pinjam dan investasi koperasi.',
          fullDesc: 'Aplikasi manajemen keuangan terpadu yang menangani transaksi simpan pinjam dan investasi. Memiliki 3 tingkat akses: Superadmin (kontrol penuh), Staff (operasional), dan Investor (monitoring investasi).'
        },
        {
          title: 'Company Profile Koperasi RAS',
          shortDesc: 'Website profil perusahaan untuk Koperasi Raya Abadi Saudara untuk meningkatkan visibilitas digital.',
          fullDesc: 'Aplikasi company profile yang dirancang untuk memperkenalkan profil Koperasi Raya Abadi Saudara kepada publik secara profesional. Situs ini mencakup informasi tentang layanan, visi misi, sejarah perusahaan, serta galeri kegiatan.'
        },
        {
          title: 'DualCode - Layanan Jasa Joki',
          shortDesc: 'Platform penyedia layanan jasa joki tugas akademik secara profesional.',
          fullDesc: 'Website layanan profesional yang menawarkan jasa pengerjaan tugas (joki) dengan kualitas terjamin. Menggunakan Laravel sebagai backend dan React sebagai frontend, serta dilengkapi sistem autentikasi Google Login untuk keamanan dan kemudahan pengguna.'
        }
      ]
    },
    cta: {
      title: 'Mari Terhubung.',
      intro: 'Saya Abi Suryo Negoro, Backend Developer yang tertarik pada pengembangan aplikasi web dan solusi digital. Terbuka untuk peluang kerja, kolaborasi proyek, dan diskusi seputar teknologi.',
      ask: 'Punya ide atau ingin bekerja sama? Hubungi saya melalui email atau WhatsApp.',
      email: 'Kirim Email',
      emailHref: 'mailto:suryonegoro2006@gmail.com?subject=Kolaborasi%20dan%20Peluang%20Kerja',
      whatsapp: 'WhatsApp',
      whatsappHref: 'https://wa.me/6285719630624',
    },
    footer: {
      signOff: 'Terima kasih.',
      identity: 'Abi Suryo Negoro — Backend Developer & Web Developer',
      message: 'Sudah sampai di sini — berarti Anda sudah membaca sepotong cerita saya. Kalau ada proyek atau pertanyaan, kirim surat saja.',
      address: [
        { label: 'suryonegoro2006@gmail.com', href: 'mailto:suryonegoro2006@gmail.com', icon: 'mail' },
        { label: '+62 857 1963 0624', href: 'tel:+6285719630624', icon: 'phone' },
        { label: 'Bogor, Jawa Barat', href: 'https://maps.google.com/?q=Bogor,Jawa+Barat', icon: 'pin' }
      ],
      socials: [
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
      langButton: 'EN',
      cvHref: '/images/cv/CV ABI SURYO NEGORO.pdf',
      cvLabel: 'CV',
      menuLabel: 'Menu',
      closeLabel: 'Close',
    },
    hero: {
      title: 'Abi Suryo Negoro',
      alt: 'Portrait of Abi Suryo Negoro',
      caption: 'Working server-side, assembling the interface on the client.',
      place: 'Bogor, Indonesia',
      role: 'Backend Developer & Web Developer',
      sentence: 'Focused on building web applications and backend systems with PHP, Laravel, and CodeIgniter 4.',
      facts: [
        { label: 'Now', value: 'Building web projects and backend systems' },
        { label: 'Study', value: 'BSc Informatics, semester 7, GPA 3.32' }
      ],
      stack: ['PHP', 'Laravel', 'CodeIgniter 4', 'MySQL', 'React', 'JavaScript'],
      ctaPrimary: 'See projects',
      ctaSecondary: 'Download CV',
      cvHref: '/images/cv/CV ABI SURYO NEGORO.pdf',
      socials: [
        { label: 'Email', icon: 'email', href: 'mailto:suryonegoro2006@gmail.com' },
        { label: 'WhatsApp', icon: 'whatsapp', href: 'https://wa.me/6285719630624' },
        { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/abi-suryo-negoro-76b83b342/' }
      ]
    },
    about: {
      title: 'Hello, I\'m Abi.',
      dateLine: 'Bogor, November 2026',
      paragraphs: [
        'I am Abi Suryo Negoro, a 7th-semester Informatics Engineering student at Universitas Indraprasta PGRI.',
        'I am drawn to web application development, especially backend development. In practice that means PHP, Laravel, CodeIgniter 4, JavaScript, React.js, and MySQL.',
        'I also have experience teaching Informatics Technology at SMA Negeri 1 Tajurhalang. That gave me the chance to share what I know, explain technology to a class, and guide students through the basics of web development.',
        'Right now I keep developing my web development skills, building projects, and learning new technologies to produce digital solutions that are actually useful.',
        'I believe learning and improving are an essential part of the journey of a developer.'
      ],
      indexLabel: 'In this letter',
      index: ['Who I am', 'Focus & tools', 'Teaching experience', 'What I am building', 'How I learn'],
      portraitAlt: 'Profile photo of Abi Suryo Negoro',
      signature: 'Abi Suryo Negoro',
      signRole: 'Backend Developer & Web Developer',
      tearNote: 'Want the long version?',
      downloadCvHref: '/images/cv/CV ABI SURYO NEGORO.pdf',
      downloadCvLabel: 'Download CV',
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
          place: 'Universitas Indraprasta PGRI · university',
          detail: 'BSc Informatics · GPA 3.32 · semester 7'
        }
      ]
    },
    skills: {
      title: 'Skills',
      note: 'The technologies I use daily, and what each one actually is.',
      columns: { tech: 'Technology', kind: 'Kind' },
      kinds: {
        language: 'Programming language',
        framework: 'Framework',
        database: 'Database',
        tool: 'Tool'
      },
      items: [
        { name: 'PHP', kind: 'language' },
        { name: 'JavaScript', kind: 'language' },
        { name: 'HTML & CSS', kind: 'language' },
        { name: 'Laravel', kind: 'framework' },
        { name: 'CodeIgniter 4', kind: 'framework' },
        { name: 'React.js', kind: 'framework' },
        { name: 'MySQL', kind: 'database' },
        { name: 'Git', kind: 'tool' },
        { name: 'GitHub', kind: 'tool' },
        { name: 'VS Code', kind: 'tool' },
        { name: 'Laragon', kind: 'tool' }
      ]
    },
    teaching: {
      title: 'Teaching Documentation',
      desc: 'Teaching experience: Informatics Technology, grades XI & XII, SMAN 1 Tajurhalang.',
      coverKicker: 'Documentation book · Teaching experience',
      coverTitle: 'See the teaching documentation',
      coverSub: 'A visual record of teaching, sharing, and learning with students at SMA Negeri 1 Tajurhalang.',
      coverHint: 'Click to open the book',
      coverRange: 'August — November 2026',
      openLabel: 'Open the documentation book',
      prevLabel: 'Previous page',
      nextLabel: 'Next page',
      backTitle: 'Thank you.',
      backNote: 'Four notes from teaching grades XI and XII at SMAN 1 Tajurhalang. Come back and turn through them any time.',
      tiles: [
        {
          values: ['Grade XII', 'HTML & CSS', '24 students', 'Lab'],
          datePlace: ['August 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Photo: Abi Suryo Negoro'
        },
        {
          values: ['Grade XI', 'JavaScript Basics', '28 students', 'Lab'],
          datePlace: ['September 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Photo: Abi Suryo Negoro'
        },
        {
          values: ['Grade XII', 'Web Programming', '24 students', 'Final Project'],
          datePlace: ['October 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Photo: Abi Suryo Negoro'
        },
        {
          values: ['Grade XI', 'Data Structures', '28 students', 'Exercise'],
          datePlace: ['November 2026', 'SMAN 1 Tajurhalang'],
          byline: 'Photo: Abi Suryo Negoro'
        }
      ]
    },
    projects: {
      title: 'Project Portfolio',
      subtitle: 'Five built and deployed systems: school attendance, social media analysis, cooperative finance, company profile, and professional services.',
      demo: 'Live Demo',
      counterOf: 'of',
      prevLabel: 'Previous project',
      nextLabel: 'Next project',
      shotAlt: 'Screenshot of',
      items: [
        {
          title: 'TAAT School Attendance Information System',
          shortDesc: 'School attendance information system application for digital student attendance management.',
          fullDesc: 'A school attendance information system application developed to help manage student attendance data and school administrative activities digitally. This system provides management of student, teacher, class data, and attendance monitoring.'
        },
        {
          title: 'FollowCheck – Instagram Follower Analyzer',
          shortDesc: 'Web application for analyzing Instagram followers and following relationships.',
          fullDesc: 'A web application for analyzing Instagram followers and following relationships based on official Instagram export data. It helps users discover accounts that do not follow back, mutual accounts, and makes follower/following data analysis easier.'
        },
        {
          title: 'Koperasi RAS Financial System',
          shortDesc: 'Financial management system for cooperative savings, loans, and investments.',
          fullDesc: 'An integrated financial management application handling savings, loans, and investment transactions. Features 3 access levels: Superadmin (full control), Staff (operational), and Investor (monitoring investments).'
        },
        {
          title: 'Koperasi RAS Company Profile',
          shortDesc: 'Company profile website for Koperasi Raya Abadi Saudara to increase digital visibility.',
          fullDesc: 'A company profile platform designed to professionally introduce Koperasi Raya Abadi Saudara to the public. This site includes information about services, vision and mission, company history, and activity galleries.'
        },
        {
          title: 'DualCode - Professional Services',
          shortDesc: 'Platform providing professional academic assistance services.',
          fullDesc: 'A professional service website offering academic task assistance (joki) with guaranteed quality. Built with a Laravel backend and React frontend, it features a seamless Google Login authentication system for security and ease of use.'
        }
      ]
    },
    cta: {
      title: 'Let\'s connect.',
      intro: 'I am Abi Suryo Negoro, a Backend Developer interested in web applications and digital solutions. Open to job opportunities, project collaborations, and conversations about technology.',
      ask: 'Have an idea, or want to work together? Reach me by email or WhatsApp.',
      email: 'Send Email',
      emailHref: 'mailto:suryonegoro2006@gmail.com?subject=Kolaborasi%20dan%20Peluang%20Kerja',
      whatsapp: 'WhatsApp',
      whatsappHref: 'https://wa.me/6285719630624',
    },
    footer: {
      signOff: 'Thank you.',
      identity: 'Abi Suryo Negoro — Backend Developer & Web Developer',
      message: 'You made it this far — meaning you\'ve read a slice of my story. If there\'s a project or question, just send a note.',
      address: [
        { label: 'suryonegoro2006@gmail.com', href: 'mailto:suryonegoro2006@gmail.com', icon: 'mail' },
        { label: '+62 857 1963 0624', href: 'tel:+6285719630624', icon: 'phone' },
        { label: 'Bogor, West Java', href: 'https://maps.google.com/?q=Bogor,Jawa+Barat', icon: 'pin' }
      ],
      socials: [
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

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('portfolio_lang') || 'id';
  });

  useEffect(() => {
    localStorage.setItem('portfolio_lang', lang);
    // The document is served in Indonesian; the toggle has to say so, or a screen
    // reader keeps pronouncing English copy with an Indonesian voice.
    document.documentElement.lang = lang;
  }, [lang]);

  const t = translations[lang];

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'id' ? 'en' : 'id'));
  };

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
