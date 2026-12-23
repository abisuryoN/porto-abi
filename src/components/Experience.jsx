import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plane, Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '../context/LanguageContext'
import { pathFor } from '../data/projectsData'
import PhotoLightbox from './PhotoLightbox'

gsap.registerPlugin(ScrollTrigger)

function TeachingStats({ en }) {
  return <figure className="work-stats">
    <img src="/images/teaching/papan.webp" alt={en ? 'Abi teaching at the whiteboard' : 'Abi mengajar di depan papan tulis'}
      width="553" height="760" loading="lazy" fetchPriority="low" decoding="async"/>
    <figcaption>
      <dl>
        <div><dt>{en ? 'classes taught' : 'kelas diajar'}</dt><dd>7</dd></div>
        <div><dt>{en ? 'students taught' : 'siswa diajar'}</dt><dd>≈300</dd></div>
      </dl>
      <div className="school-scale">
        <strong>{en ? 'School size' : 'Skala sekolah'}</strong>
        <p>{en ? 'About 1,200 students and 50 teachers.' : 'Sekitar 1.200 siswa dan 50 guru.'}</p>
      </div>
    </figcaption>
  </figure>
}

function Milestone({ en, slug, org, logo, period, role, visual, children, extra, points }) {
  const [expanded, setExpanded] = useState(false)
  const panel = slug + '-contribution'
  useLayoutEffect(() => {
    if (window.portfolioNavigation?.returning?.expanded?.includes(panel)) {
      queueMicrotask(() => setExpanded(true))
    }
  }, [panel])
  return <li id={'experience-' + slug} className="milestone reveal">
    <span className="work-dot" aria-hidden="true"/>
    <div className="work-entry">
      <article>
        <header>
          <img className={'work-logo work-logo--' + logo} src={logo === 'afbenesia' ? '/images/afbnesia.png' : '/images/experience/' + logo + '.webp'}
            alt="" loading="lazy" fetchPriority="low" width="64" height="64"/>
          <div>
            <p className="work-date">{period}</p>
            <h3>{org}</h3>
          </div>
        </header>
        <p className="work-role">{role}</p>
        <p className="work-summary">{children}</p>
      </article>
      <div className="work-links">
        <button type="button" aria-expanded={expanded} aria-controls={panel}
          onClick={() => setExpanded(value => !value)}>
          <Plus aria-hidden="true" size={17}/>{en ? 'Technical details' : 'Rincian teknis'}
        </button>
        <div className="work-details" id={panel} hidden={!expanded}>
          <p>{extra}</p>
          <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>
        </div>
        <a className="text-link" href={pathFor(en,slug)}>
          {en ? 'Case study' : 'Studi kasus'} <ArrowUpRight size={16} aria-hidden="true"/>
        </a>
      </div>
    </div>
    <div className="work-visual">{visual}</div>
  </li>
}

export function Experience({ en }) {
  const { t } = useLanguage()
  const timelineRef = useRef(null)
  useLayoutEffect(() => {
    const timeline = timelineRef.current
    if (!timeline) return undefined
    const dots = [...timeline.querySelectorAll('.work-dot')]
    const mobile = matchMedia('(max-width: 710px)')
    let startY = 0
    let travel = 0
    let positions = []
    const measure = () => {
      // Offset coordinates ignore the reveal transform, which can still be
      // settling while a resize or Back navigation refreshes ScrollTrigger.
      positions = dots.map(dot => dot.offsetParent.offsetTop + dot.offsetTop)
      // On phones the rail spans all three entries, including the text
      // below the last dot. Keep the desktop route between dot centres.
      startY = mobile.matches ? 12 : positions[0]
      const endY = mobile.matches ? timeline.clientHeight - 12 : positions.at(-1)
      travel = Math.max(1, endY - startY)
      timeline.style.setProperty('--timeline-start', startY + 'px')
      timeline.style.setProperty('--timeline-length', travel + 'px')
    }
    const paint = self => {
      const y = travel * self.progress
      timeline.style.setProperty('--progress-px', y + 'px')
      timeline.style.setProperty('--plane-angle', self.direction < 0 ? '-45deg' : '135deg')
      dots.forEach((dot, index) => dot.classList.toggle('is-passed', positions[index] <= startY + y + 1))
    }
    measure()
    const trigger = ScrollTrigger.create({
      trigger: timeline,
      start: () => {
        measure()
        return timeline.getBoundingClientRect().top + window.scrollY + startY - window.innerHeight / 2
      },
      end: () => timeline.getBoundingClientRect().top + window.scrollY + startY + travel - window.innerHeight / 2,
      onUpdate: paint,
      onRefresh: paint,
    })
    const observer = new ResizeObserver(() => ScrollTrigger.refresh())
    observer.observe(timeline)
    observer.observe(document.body)
    let active = true
    document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh() })
    return () => { active = false; observer.disconnect(); trigger.kill() }
  }, [en])
  return <section className="experience-section" id="experience" aria-labelledby="work-title">
    <div className="shell">
      <header className="chapter-head reveal">
        <h2 className="h2" id="work-title">{en ? 'Professional experience' : 'Pengalaman kerja'}</h2>
        <nav className="quick-links" aria-label={en ? 'More sections' : 'Bagian lainnya'}>
          <a href="#projects">{en ? 'Projects' : 'Proyek'}</a>
          <a href="#skills">{en ? 'Skills' : 'Kemampuan'}</a>
          <a href="#certifications">{t.nav.certifications}</a>
          <a href="#education">{en ? 'Education' : 'Pendidikan'}</a>
        </nav>
      </header>
      <div className="work-timeline" ref={timelineRef}>
        <div className="work-rail" aria-hidden="true"><span className="work-rail-fill"/><Plane className="work-plane" size={22}/></div>
        <ol className="work-list">
        <Milestone en={en} slug="taat" org="SMAN 1 Tajurhalang" logo="sman"
          period={en ? 'August – December 2026' : 'Agustus – Desember 2026'}
          role={en ? 'Web Developer & IT Educator (Intern)' : 'Web Developer & IT Educator (Magang)'}
          visual={<TeachingStats en={en}/>}
          points={en ? ['Role-based access control (RBAC)', 'Student, teacher and class records', 'Attendance summaries']
            : ['Hak akses per peran (RBAC)', 'Data siswa, guru, dan kelas', 'Rekap kehadiran']}
          extra={en
            ? 'TAAT checks the distance to the gate using the Haversine formula. I implemented role-based access control (RBAC), tools to manage student, teacher and class records, and attendance reports.'
            : 'TAAT menghitung jarak ke gerbang dengan rumus Haversine. Saya menerapkan kontrol akses berbasis peran (RBAC), membuat fitur pengelolaan data siswa, guru, dan kelas, serta menyusun rekap kehadiran.'}>
          {en ? <>I built <strong>TAAT</strong> with Laravel and MySQL. It checks a dynamic QR code and the student’s location against the school radius, then tracks attendance separately for each subject. I also taught HTML, CSS and JavaScript.</>
            : <>Saya membangun sistem absensi <strong>TAAT</strong> dengan Laravel dan MySQL. Sistem ini memeriksa QR dinamis dan radius lokasi siswa serta mencatat kehadiran per mata pelajaran. Saya juga mengajar HTML, CSS, dan JavaScript.</>}
        </Milestone>
        <Milestone en={en} slug="afbenesia" org="Afbenesia — PT Afbe Cahaya Kreatif" logo="afbenesia"
          period={en ? 'August – December 2026 · Remote' : 'Agustus – Desember 2026 · Remote'}
          role="Software Development Intern"
          points={en ? ['MySQL schema, migrations and seeders', 'Functional testing and troubleshooting', 'Deployment support']
            : ['Skema, migration, dan seeder MySQL', 'Pengujian fungsional dan penelusuran bug', 'Membantu proses deployment']}
          visual={<figure className="work-dashboard"><PhotoLightbox en={en} src="/images/projects/afbenesia.webp" width={1280} height={800}
            alt={en ? 'Illustrative instructor home screen with demo data' : 'Pratinjau beranda instruktur dengan data demo'}/>
            <figcaption>{en ? 'Blade interface preview · Synthetic data' : 'Pratinjau antarmuka Blade · Data sintetis'}</figcaption></figure>}
          extra={en ? 'I worked on the MySQL schema, wrote migrations and seeders, performed functional testing and investigated bugs. I also assisted the team with deployment.'
            : 'Saya ikut merancang struktur database MySQL, menulis migration dan seeder, melakukan pengujian fungsional, serta menelusuri penyebab bug. Saya juga membantu tim dalam proses deployment.'}>
          {en ? <>I contributed to <strong>Ruang Instruktur</strong> using Laravel and PHP. I developed backend functions and CRUD operations for instructor and mentor class data.</>
            : <>Saya berkontribusi pada pengembangan <strong>Ruang Instruktur</strong> dengan Laravel dan PHP. Saya membuat fungsi backend dan operasi CRUD untuk data instruktur dan kelas mentor.</>}
        </Milestone>
        <Milestone en={en} slug="ras" org="Koperasi Raya Abadi Saudara" logo="ras"
          period={en ? 'January – March 2026' : 'Januari – Maret 2026'}
          role={en ? 'Web Developer (Project-based)' : 'Web Developer (Berbasis Proyek)'}
          points={en ? ['MySQL transactions for payments', 'Monthly arrears report']
            : ['Transaksi MySQL untuk angsuran', 'Rekap tunggakan bulanan']}
          visual={<figure className="work-dashboard">
            <PhotoLightbox en={en} src="/images/projects/ras.webp" width={1280} height={800}
              alt={en ? 'RAS monthly arrears dashboard with synthetic data' : 'Dasbor tunggakan bulanan RAS dengan data sintetis'}/>
            <figcaption>{en ? 'RAS finance dashboard · Demo data' : 'Dasbor keuangan RAS · Data demo'}</figcaption>
          </figure>}
          extra={en
            ? 'Instalment payments use a database transaction to keep loan and cash records consistent. The dashboard groups outstanding amounts by month. I performed functional testing.'
            : 'Pembayaran angsuran menggunakan transaksi database agar rincian pinjaman dan catatan kas tetap sesuai. Dasbor mengelompokkan tunggakan per bulan. Saya melakukan pengujian fungsional.'}>
          {en ? <>I designed the <strong>MySQL schema</strong> and built savings, loan and reporting tools in CodeIgniter 4. I also developed the cooperative’s public website.</>
            : <>Saya mengembangkan sistem simpan pinjam, investasi, pemasukan, pengeluaran, CRUD, dan pelaporan dengan MySQL dan CodeIgniter 4. Saya juga membuat company profile responsif dan menguji fungsionalitasnya.</>}
        </Milestone>
        </ol>
      </div>
    </div>
  </section>
}

export function Expertise({ en, items }) {
  const topics = [
    [en ? 'Backend Development' : 'Pengembangan backend', en ? 'PHP, Laravel and CodeIgniter 4 for attendance and finance applications' : 'PHP, Laravel, dan CodeIgniter 4 untuk aplikasi absensi dan keuangan', 'taat'],
    [en ? 'CRUD Operations' : 'Operasi CRUD', en ? 'Creating, reading, updating and deleting instructor data' : 'Menambah, membaca, mengubah, dan menghapus data instruktur', 'afbenesia'],
    [en ? 'Database Management' : 'Pengelolaan basis data', en ? 'MySQL table design and transactions for loan repayments' : 'Perancangan tabel dan transaksi MySQL untuk pembayaran angsuran', 'ras'],
    [en ? 'Role-Based Access Control (RBAC)' : 'Kontrol akses berbasis peran (RBAC)', en ? 'Laravel middleware to check account roles before granting access' : 'Pemeriksaan peran pengguna melalui middleware Laravel', 'taat'],
    [en ? 'Functional Testing' : 'Pengujian fungsional', en ? 'Checking application features against expected behaviour' : 'Pengujian fitur aplikasi berdasarkan alur penggunaan yang diharapkan', 'afbenesia'],
    ['Debugging', en ? 'Tracing errors found during feature testing' : 'Penelusuran penyebab kesalahan yang ditemukan saat menguji fitur', 'afbenesia'],
  ]
  return <details className="expertise">
    <summary>{en ? 'Technical expertise' : 'Keahlian teknis'}</summary>
    <ul className="skills">{topics.map(([label,desc,slug]) => <li key={label}>
      <strong>{label}</strong><span>{desc}</span>
      <a className="text-link" href={pathFor(en,slug)}>{items.find(item => item.slug === slug).short} <ArrowUpRight size={16} aria-hidden="true"/></a>
    </li>)}</ul>
  </details>
}
