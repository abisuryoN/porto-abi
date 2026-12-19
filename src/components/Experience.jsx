import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plane, Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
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
        <p>{en ? 'Active app usage is unverified.' : 'Pengguna aktif aplikasi belum terverifikasi.'}</p>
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
          <img className={'work-logo work-logo--' + logo} src={'/images/experience/' + logo + (logo === 'afbenesia' ? '.svg' : '.webp')}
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
          <a href="#education">{en ? 'Education' : 'Pendidikan'}</a>
        </nav>
      </header>
      <div className="work-timeline" ref={timelineRef}>
        <div className="work-rail" aria-hidden="true"><span className="work-rail-fill"/><Plane className="work-plane" size={22}/></div>
        <ol className="work-list">
        <Milestone en={en} slug="taat" org="SMAN 1 Tajurhalang" logo="sman"
          period={en ? 'August – December 2026' : 'Agustus – Desember 2026'}
          role={en ? "IT Teacher & Web Developer Intern" : "Guru IT & Web Developer (Magang)"}
          visual={<TeachingStats en={en}/>}
          points={en ? ['Haversine distance check', 'Adjustable gate radius', 'Class reports']
            : ['Hitung jarak Haversine', 'Atur radius gerbang', 'Rekap per kelas']}
          extra={en
            ? 'At the gate, TAAT uses the Haversine formula to check distance against a configurable radius. I also built tools to manage student, teacher and class records and attendance summaries.'
            : 'Di gerbang, TAAT menghitung jarak dengan rumus Haversine dan membandingkannya dengan radius yang dapat diatur. Saya juga mengembangkan pengelolaan siswa, guru, kelas, dan rekap kehadiran.'}>
          {en ? <>I built TAAT with <strong>QR codes that rotate every 30 seconds</strong>, location checks and subject attendance. In class, I taught HTML, CSS and JavaScript.</>
            : <>Saya mengembangkan TAAT dengan <strong>QR dinamis setiap 30 detik</strong>, validasi lokasi, dan presensi per mata pelajaran. Di kelas, saya mengajar HTML, CSS, dan JavaScript.</>}
        </Milestone>
        <Milestone en={en} slug="afbenesia" org="Afbenesia — PT Afbe Cahaya Kreatif" logo="afbenesia"
          period={en ? 'August – December 2026 · Remote' : 'Agustus – Desember 2026 · Remote'}
          role={en ? 'Web Developer (Intern)' : 'Web Developer (Magang)'}
          points={en ? ['MySQL migrations and seeders', 'Vite asset builds']
            : ['Migrasi dan seeder MySQL', 'Build aset via Vite']}
          visual={<figure className="work-dashboard"><PhotoLightbox en={en} src="/images/projects/afbenesia.webp" width={1280} height={800}
            alt={en ? 'Illustrative instructor home screen with demo data' : 'Pratinjau beranda instruktur dengan data demo'}/>
            <figcaption>{en ? 'Blade interface preview · Synthetic data' : 'Pratinjau antarmuka Blade · Data sintetis'}</figcaption></figure>}
          extra={en ? 'I worked with MySQL migrations and seeders, Composer, Vite and Node.js. Deployment used an Ubuntu VPS with Nginx, PHP-FPM, virtual host, permissions and environment configuration.'
            : 'Saya mengelola migration dan seeder MySQL, Composer, Vite, dan Node.js. Deployment memakai VPS Ubuntu, Nginx, PHP-FPM, virtual host, permission, dan konfigurasi environment.'}>
          {en ? <>I developed and deployed <strong>Ruang Instruktur</strong> with Laravel and PHP for mentor classes and learning activities.</>
            : <>Saya mengembangkan dan melakukan deployment <strong>Ruang Instruktur</strong> dengan Laravel dan PHP untuk kelas mentor serta kegiatan pembelajaran.</>}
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
    [en ? 'Backend Engineering' : 'Rekayasa backend', en ? 'PHP, Laravel and CodeIgniter 4 for attendance, finance and instructor workflows' : 'PHP, Laravel, dan CodeIgniter 4 untuk alur absensi, keuangan, dan instruktur', 0],
    [en ? 'Frontend Engineering' : 'Rekayasa frontend', en ? 'JavaScript, React and Vite for the FollowCheck interface' : 'JavaScript, React, dan Vite untuk antarmuka FollowCheck', 2],
    [en ? 'Database Engineering' : 'Rekayasa basis data', en ? 'MySQL joins, schema design, versioned migrations and seeders' : 'Join MySQL, desain skema, migration berversi, dan seeder', 1],
    [en ? 'Software Architecture' : 'Arsitektur perangkat lunak', en ? 'Queued jobs and a separate text comparison service' : 'Antrean job dan layanan terpisah untuk perbandingan teks', 3],
    [en ? 'API Development' : 'Pengembangan API', en ? 'PHP endpoints for feedback and session checks' : 'Endpoint PHP untuk umpan balik dan pemeriksaan sesi', 2],
    [en ? 'Security & Authentication' : 'Keamanan dan autentikasi', en ? 'Role middleware and single-use QR tokens' : 'Middleware peran dan token QR sekali pakai', 0],
    [en ? 'Testing & Quality Assurance' : 'Pengujian dan jaminan mutu', en ? 'Functional testing and automated checks for ZIP parsing and duplicate accounts' : 'Pengujian fungsional dan tes otomatis pembacaan ZIP serta duplikasi akun', 2],
    [en ? 'Version Control & Deployment' : 'Kontrol versi dan deployment', en ? 'Git, GitHub, Composer, PHP-FPM and virtual host setup' : 'Git, GitHub, Composer, PHP-FPM, dan konfigurasi virtual host', 4],
  ]
  return <details className="expertise">
    <summary>{en ? 'Technical expertise' : 'Keahlian teknis'}</summary>
    <ul className="skills">{topics.map(([label,desc,i]) => <li key={label}>
      <strong>{label}</strong><span>{desc}</span>
      <a className="text-link" href={pathFor(en,items[i].slug)}>{items[i].short} <ArrowUpRight size={16}/></a>
    </li>)}</ul>
  </details>
}
