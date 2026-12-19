import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, ClipboardCheck, CodeXml, Contact, Database as DatabaseIcon, FileArchive, FileBarChart, GitCompareArrows, Layers3, Lightbulb, Link2, List, ListChecks, MapPin, MessageSquare, Presentation, QrCode, ScanText, ShieldCheck, Sigma, TestTube2, TrendingUp, UsersRound, Video, Wallet, CalendarClock, BookOpen, LayoutDashboard, BadgeCheck, Rocket } from 'lucide-react'
import { Children, createContext, createElement, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import useMediaQuery from '../hooks/useMediaQuery'
import { cases } from '../data/cases'
import { pathFor } from '../data/projectsData'
import ProjectLinks from './ProjectLinks'

const WAVE = 'M0 52 C 120 18 240 86 360 52 C 480 18 600 86 720 52 C 840 18 960 86 1080 52 C 1200 18 1320 86 1440 52 L1440 90 L0 90 Z'
const FEATURE_ICONS = {
  taat: [QrCode, MapPin, UsersRound, ClipboardCheck],
  ras: [Wallet, CalendarClock, TrendingUp, FileBarChart],
  followcheck: [FileArchive, GitCompareArrows, DatabaseIcon, MessageSquare],
  lms: [BookOpen, ScanText, Sigma, ListChecks],
  afbenesia: [LayoutDashboard, BadgeCheck, Presentation, Video],
  'profil-ras': [Link2, List, Contact],
}

function spotlight(event) {
  if (event.pointerType !== 'mouse') return
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
}

function BentoCard({ className = '', children, ...props }) {
  return <section className={'case-card reveal ' + className} onPointerMove={spotlight} {...props}>{children}</section>
}

const ExpansionContext = createContext(null)

// Measure the uncut text, not the animated paragraph. Both the text and
// the card below it can then use the same easing without shifting siblings.
function useCardRows(ref, columns, activeId) {
  useLayoutEffect(() => {
    if (!columns) return
    const grid = ref.current
    const cards = [...grid.children]
    const paragraphs = cards.map(card => card.querySelector('.is-expandable > p'))
    const measure = () => {
      const full = paragraphs.map(p => p?.firstElementChild.getBoundingClientRect().height ?? 0)
      const preview = paragraphs.map((p, i) => p ? Math.min(full[i], 3 * parseFloat(getComputedStyle(p).lineHeight)) : 0)
      const closed = cards.slice(0, columns).map((card, i) =>
        card.getBoundingClientRect().height - (paragraphs[i]?.getBoundingClientRect().height ?? 0) + preview[i])
      const baseline = Math.max(...closed)
      paragraphs.forEach((p, i) => p?.style.setProperty('--body-height', full[i] + 'px'))
      if (cards.length !== 2 * columns) return
      grid.style.setProperty('--preview-row', baseline + 'px')
      closed.forEach((height, i) => {
        const extra = paragraphs[i]?.id === activeId ? full[i] - preview[i] : 0
        cards[i + columns].style.setProperty('--push', Math.max(0, height + extra - baseline) + 'px')
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    grid.querySelectorAll('h3, .is-expandable > p > span').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [ref, columns, activeId])
}

function AdaptiveGrid({ as = 'div', className = '', children }) {
  const count = Children.count(children)
  const layout = count === 1 ? 'one' : count === 2 || count === 4 ? 'two'
    : count === 5 || count > 6 && count % 3 === 2 ? 'balanced-two' : 'three'
  const expansion = useState(null)
  const ref = useRef(null)
  const mobile = useMediaQuery('(max-width: 700px)')
  const columns = className === 'case-intro-grid' ? 3 : className === 'case-deep' || className === 'case-closing-grid' ? 2 : 0
  useCardRows(ref, mobile ? columns : 0, expansion[0])
  return <ExpansionContext.Provider value={expansion}>
    {createElement(as, { ref, className: 'case-adaptive-grid ' + className, 'data-count': count, 'data-grid': layout, 'data-last': count % 3 }, children)}
  </ExpansionContext.Provider>
}

// Soft hyphens are optional syllable breaks, used only when the narrow
// overview columns need them. Many browsers lack an Indonesian dictionary.
const longWords = [
  'ber-dasar-kan', 'de-ploy-ment', 'di-nor-ma-li-sa-si', 'mem-ban-ding-kan',
  'mem-ba-ngun', 'meng-eks-trak', 'mengem-bangkan', 'meng-ga-bung-kan',
  'meng-hu-bung-kan', 'meng-urut-kan', 'men-je-las-kan', 'me-nya-tu-kan',
  'pem-ba-yar-an', 'peme-riksaan', 'pem-ro-ses-an', 'pe-nge-lo-la-an',
  'pe-nyim-pan-an', 'per-ban-ding-an', 'back-ground', 'com-par-i-son',
  'com-pe-ten-cies', 'in-for-ma-tion', 'in-stal-ments', 'in-tro-duc-tion',
  'man-age-ment', 'sub-mis-sions',
]
const breaks = new Map(longWords.map(word => [word.replaceAll('-', ''), word.replaceAll('-', '\u00ad')]))

function hyphenate(text) {
  return text.replace(/[a-z]{9,}/gi, word => {
    const pattern = breaks.get(word.toLowerCase())
    return pattern ? word[0] + pattern.slice(1) : word
  })
}

function ExpandableText({ text, en }) {
  const [activeId, setActiveId] = useContext(ExpansionContext)
  const id = useId()
  const expandable = text.length > 48
  const open = activeId === id
  return <div className={'case-expand-text' + (open ? ' is-open' : '') + (expandable ? ' is-expandable' : '')}>
    <p id={id}><span>{hyphenate(text)}</span></p>
    {expandable && <button type="button" className="case-expand-toggle" aria-controls={id} aria-expanded={open}
      aria-label={open ? (en ? 'Collapse full description' : 'Tutup deskripsi lengkap') : (en ? 'Read full description' : 'Baca deskripsi lengkap')}
      onClick={() => setActiveId(open ? null : id)}>{open ? (en ? 'Less' : 'Tutup') : (en ? 'More' : 'Baca')}<ChevronDown size={15} aria-hidden="true"/></button>}
  </div>
}

function CardTitle({ icon, children }) {
  return <h3>{createElement(icon, { className:'case-card-icon', size:19, strokeWidth:1.7, 'aria-hidden':true })}{children}</h3>
}

function CaseWave({ color }) {
  return <div className="section-wave case-wave" data-color={color} aria-hidden="true">
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none"><path fill="currentColor" d={WAVE}/></svg>
  </div>
}

function Architecture({ flows, en }) {
  const [selected, setSelected] = useState(null)
  return <div className="case-diagram" role="group" aria-label={en ? 'System data flow' : 'Alur data sistem'}>
    {flows.map((flow, index) => <div data-count={flow.length} className={'case-flow' + (selected !== null && selected !== index ? ' is-dimmed' : '')} key={index}>
      {flow.map((node, i) => <div className="case-flow-step" key={node}>
        <button type="button" className="case-flow-node" aria-pressed={selected === index}
          aria-label={node}
          onClick={() => setSelected(value => value === index ? null : index)}
          title={en ? `Highlight flow ${index + 1}: ${flow.join(' → ')}` : `Sorot alur ${index + 1}: ${flow.join(' → ')}`}>
          {node.replace(/([a-z])([A-Z])/g, '$1\u200b$2')}
        </button>{i < flow.length - 1 && <ArrowRight aria-hidden="true" size={19}/>}</div>)}
    </div>)}
  </div>
}

function EntityGraph({ rows, mobile = false, activeEntity, onHover, onLeave, onSelect, en }) {
  const names = [...new Set(rows.flatMap(([from, to]) => [from, to]))]
  const depth = Object.fromEntries(names.map(name => [name, 0]))
  for (let pass = 0; pass < names.length; pass++) {
    rows.forEach(([from, to]) => { depth[to] = Math.max(depth[to], depth[from] + 1) })
  }
  const columns = Math.max(...Object.values(depth)) + 1
  const layers = Array.from({ length: columns }, (_, col) => names.filter(name => depth[name] === col))
  for (let col = 1; col < layers.length; col++) {
    layers[col].sort((left, right) => {
      const parentPosition = name => {
        const parents = rows.filter(([, to]) => to === name).map(([from]) => from)
        return parents.reduce((sum, parent) => sum + layers[depth[parent]].indexOf(parent), 0) / Math.max(1, parents.length)
      }
      return parentPosition(left) - parentPosition(right)
    })
  }
  const nodeWidth = mobile ? 234 : 244
  const nodeHeight = mobile ? 82 : 78
  const columnGap = 100
  const rowGap = mobile ? 30 : 24
  const pad = mobile ? 18 : 24
  const longEdges = rows.filter(([from, to]) => depth[to] - depth[from] > 1)
  const contentHeight = mobile
    ? names.length * nodeHeight + Math.max(0, names.length - 1) * rowGap
    : Math.max(...layers.map(layer => layer.length * nodeHeight + Math.max(0, layer.length - 1) * rowGap))
  const width = mobile ? 284 : pad * 2 + columns * nodeWidth + (columns - 1) * columnGap
  const height = mobile ? pad * 2 + contentHeight
    : pad * 2 + contentHeight + (longEdges.length ? longEdges.length * 18 + 28 : 0)
  const ordered = layers.flat()
  const nodes = ordered.map((name, index) => {
    const col = depth[name]
    const layer = layers[col]
    const row = layer.indexOf(name)
    return {
      name, col,
      x: mobile ? pad : pad + col * (nodeWidth + columnGap),
      y: mobile ? pad + index * (nodeHeight + rowGap)
        : pad + (contentHeight - (layer.length * nodeHeight + (layer.length - 1) * rowGap)) / 2 + row * (nodeHeight + rowGap),
      keys: [...new Set(rows.filter(([, to]) => to === name).map(([, , key]) => key))],
    }
  })
  const byName = Object.fromEntries(nodes.map(node => [node.name, node]))
  const connectedNames = new Set(rows.filter(([from, to]) => from === activeEntity || to === activeEntity).flatMap(([from, to]) => [from, to]))
  return <svg viewBox={`0 0 ${width} ${height}`} data-layout={mobile ? 'mobile' : 'desktop'}
    xmlns="http://www.w3.org/2000/svg" role="group" aria-label={en ? 'Interactive entity relationship diagram' : 'Diagram relasi entitas interaktif'}>
    <defs><marker id={mobile ? 'case-erd-arrow-mobile' : 'case-erd-arrow-desktop'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#c41e3a"/></marker></defs>
    {rows.map(([from, to, key, cardinality], index) => {
      const a = byName[from], b = byName[to]
      const outgoing = rows.filter(([source]) => source === from)
      const incoming = rows.filter(([, target]) => target === to)
      const fromIndex = outgoing.findIndex(([, target, fk]) => target === to && fk === key)
      const toIndex = incoming.findIndex(([source, , fk]) => source === from && fk === key)
      const x1 = a.x + nodeWidth, x2 = mobile ? b.x + nodeWidth : b.x
      const y1 = a.y + nodeHeight / 2 + (fromIndex - (outgoing.length - 1) / 2) * 13
      const y2 = b.y + nodeHeight / 2 + (toIndex - (incoming.length - 1) / 2) * 13
      const isLong = !mobile && b.col - a.col > 1
      const bend = x1 + (x2 - x1) / 2 + (index % 3 - 1) * 6
      const lane = pad + contentHeight + 16 + longEdges.findIndex(edge => edge[0] === from && edge[1] === to && edge[2] === key) * 18
      const path = mobile
        ? `M${x1} ${y1} H${264 + (index % 4) * 4} V${y2} H${x2}`
        : isLong
        ? `M${x1} ${y1} H${x1 + 18} V${lane} H${x2 - 18} V${y2} H${x2}`
        : `M${x1} ${y1} H${bend} V${y2} H${x2}`
      return <g key={from + to + key} className={'case-erd-edge' + (activeEntity ? (activeEntity === from || activeEntity === to ? ' is-connected' : ' is-muted') : '')}>
        <path d={path} fill="none" stroke="#bd7580" strokeWidth="1.5" markerEnd={`url(#${mobile ? 'case-erd-arrow-mobile' : 'case-erd-arrow-desktop'})`}/>
        <text x={x2 - 9} y={y2 - 7} textAnchor="end" fill="#df8c9a" fontSize="11" fontFamily="Arial, sans-serif">{'1:' + (cardinality || 'N')}</text>
        <title>{from + ' 1 → ' + (cardinality || 'N') + ' ' + to + ' · FK ' + key}</title>
      </g>
    })}
    {nodes.map(({ name, x, y, keys }) => <g key={name} tabIndex={0} role="button"
      aria-label={`${name}. PK id${keys.length ? `. FK ${keys.join(', ')}` : ''}`}
      aria-pressed={activeEntity === name}
      className={'case-erd-node' + (activeEntity ? (activeEntity === name ? ' is-active' : connectedNames.has(name) ? ' is-connected' : ' is-muted') : '')}
      onMouseEnter={() => onHover(name)} onMouseLeave={onLeave}
      onFocus={() => onHover(name)} onBlur={onLeave}
      onClick={() => onSelect(name)}
      onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(name) } }}>
      <title>{`${name} · PK id${keys.length ? ` · FK ${keys.join(', ')}` : ''}`}</title>
      <rect x={x} y={y} width={nodeWidth} height={nodeHeight} fill="#242323"/>
      <text x={x + 14} y={y + 24} fill="#f0efeb" fontSize="14" fontWeight="600" fontFamily="Arial, sans-serif">{name}</text>
      <text x={x + 14} y={y + 46} fill="#b8b1aa" fontSize={mobile ? '12' : '11'} fontFamily="Arial, sans-serif">PK id</text>
      {keys.length > 0 && <text x={x + 14} y={y + 65} fill="#df8c9a" fontSize={mobile ? '11.5' : '10.5'} fontFamily="Arial, sans-serif">{'FK ' + keys.join(', ')}</text>}
    </g>)}
  </svg>
}

function Database({ data, en }) {
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const activeEntity = hovered || selected
  if (!data.db) return <p>{data.schema}</p>
  if (data.independent) return <><p>{data.schema}</p><AdaptiveGrid className="case-storage">
    {data.db.map(([system,table,key]) => <div key={table}><strong>{system}</strong><span>{table}</span><small>{key}</small></div>)}
  </AdaptiveGrid></>
  return <><p>{data.schema}</p>
    <div className="case-erd" role="region" aria-label={en ? 'Entity relationships from the source schema' : 'Relasi entitas dari skema sumber'}>
      {[false, true].map(mobile => <EntityGraph key={String(mobile)} rows={data.db} mobile={mobile} activeEntity={activeEntity} en={en}
        onHover={setHovered} onLeave={() => setHovered(null)}
        onSelect={name => setSelected(value => value === name ? null : name)}/>)}
    </div>
  </>
}

export default function CaseStudyLayout({ en, project, next, prev }) {
  const [origin, setOrigin] = useState(null)
  useEffect(() => {
    const update = () => setOrigin(window.portfolioNavigation?.getOrigin() || null)
    update()
    window.addEventListener('portfolio-origin-ready', update)
    return () => window.removeEventListener('portfolio-origin-ready', update)
  }, [])
  const fromExperience = origin?.sourceSection === 'experience'
  const backHref = origin?.sourceRoute
    ? pathFor(en) + '#' + (fromExperience ? origin.sourceElementId : 'projects')
    : pathFor(en) + '#projects'
  const c = cases(en)[project.slug]
  const detail = [
    [en ? 'Technical challenge' : 'Tantangan teknis', c.challenge, CircleHelp],
    [en ? 'Implementation decisions' : 'Keputusan implementasi', c.decision, Lightbulb],
    [en ? 'Security' : 'Keamanan', c.security, ShieldCheck],
    [en ? 'Testing & validation' : 'Pengujian dan validasi', c.tests, TestTube2],
  ]
  const featureIcons = FEATURE_ICONS[project.slug] || []
  const compactStatus = project.login ? (en ? 'Online' : 'Daring')
    : project.slug === 'afbenesia' ? (en ? 'Private' : 'Privat')
    : project.slug === 'lms' ? (en ? 'Public code' : 'Kode publik')
    : (en ? 'Public' : 'Publik')
  return <article className="case" data-project={project.slug}>
    <header className="case-hero">
      <div className="shell case-hero-grid">
        <div className="case-hero-copy">
          <a className="case-back" href={backHref}><ArrowLeft size={18} aria-hidden="true"/>{fromExperience ? (en ? 'Back to experience' : 'Kembali ke pengalaman kerja') : (en ? 'Back to projects' : 'Kembali ke proyek')}</a>
          <div className="case-hero-content">
            <div className="case-hero-heading">
              <p className="case-status">{project.status}</p>
              <h1>{project.title}</h1>
            </div>
            <div className="case-hero-detail">
              <p className="case-lead">{project.summary}</p>
              <p className="case-hero-stack">{project.stack}</p>
              <ProjectLinks project={project} en={en} detail/>
            </div>
          </div>
        </div>
      </div>
    </header>
    <CaseWave color="ink"/>
    <div className="case-body">
      <div className="case-band case-band--ink case-band--main"><div className="shell">
        <section className="case-chapter" aria-labelledby="case-overview-title">
          <div className="case-chapter-head">
            <p className="case-chapter-no">01 / {en ? 'Project context' : 'Konteks proyek'}</p>
            <h2 id="case-overview-title">{en ? 'Project overview' : 'Ringkasan proyek'}</h2>
          </div>
          <AdaptiveGrid className="case-intro-grid">
            <BentoCard className="case-card--overview">
              <p className="case-card-label">{en ? 'At a glance' : 'Sekilas'}</p>
              <CardTitle icon={BookOpen}><span className="case-overview-full-title">{project.title}</span><span className="case-overview-compact-title">{en ? 'At a glance' : 'Sekilas'}</span></CardTitle>
              <ExpandableText text={project.summary} en={en}/>
            </BentoCard>
            <BentoCard className="case-card--problem">
              <CardTitle icon={CircleHelp}>{en ? 'The problem' : 'Masalah'}</CardTitle>
              <ExpandableText text={c.problem} en={en}/>
            </BentoCard>
            <BentoCard className="case-card--solution">
              <CardTitle icon={Lightbulb}>{en ? 'The solution' : 'Solusi'}</CardTitle>
              <ExpandableText text={c.solution} en={en}/>
            </BentoCard>
            <BentoCard className="case-card--contribution">
              <CardTitle icon={CodeXml}>{en ? 'My contri\u00adbution' : 'Kontri\u00adbusi saya'}</CardTitle>
              <ExpandableText text={project.work} en={en}/>
            </BentoCard>
            <BentoCard className="case-card--technology">
              <CardTitle icon={Layers3}>{en ? 'Tech\u00adnology' : 'Teknologi'}</CardTitle>
              <ul className="case-chip-list">{project.stack.split(', ').map(tech => <li key={tech}>{tech}</li>)}</ul>
            </BentoCard>
            <BentoCard className="case-card--status">
              <CardTitle icon={BadgeCheck}>{en ? 'Project status' : 'Status proyek'}</CardTitle>
              <p><span className="case-status-dot" aria-hidden="true"/><span className="case-status-full">{project.status}</span><span className="case-status-compact" aria-label={project.status}>{compactStatus}</span></p>
            </BentoCard>
          </AdaptiveGrid>
        </section>
        <section className="case-chapter case-feature-chapter" aria-labelledby="case-features-title">
          <div className="case-chapter-head">
            <p className="case-chapter-no">02 / {en ? 'What it does' : 'Kemampuan sistem'}</p>
            <h2 id="case-features-title">{en ? 'Core features' : 'Fitur utama'}</h2>
          </div>
          <AdaptiveGrid as="ul" className="case-features">{c.features.map((feature, i) => {
            const Icon = featureIcons[i] || ClipboardCheck
            return <li className="case-card case-feature-card reveal" key={feature} onPointerMove={spotlight}>
              <div className="case-feature-top"><Icon size={24} strokeWidth={1.6} aria-hidden="true"/></div>
              <h3>{feature}</h3>
            </li>
          })}</AdaptiveGrid>
        </section>
        <section className="case-chapter case-technical" aria-labelledby="case-technical-title">
          <div className="case-chapter-head">
            <p className="case-chapter-no">03 / {en ? 'Under the hood' : 'Di balik sistem'}</p>
            <h2 id="case-technical-title">{en ? 'System design' : 'Rancangan sistem'}</h2>
          </div>
          <div className="case-technical-layout">
            <section className="case-tech-panel" aria-labelledby="case-architecture-title">
              <h3 id="case-architecture-title">{en ? 'System architecture' : 'Arsitektur sistem'}</h3>
              <Architecture flows={c.flows} en={en}/>
            </section>
            <section className="case-tech-panel case-tech-panel--database" aria-labelledby="case-database-title">
              <h3 id="case-database-title">{en ? 'Database design' : 'Desain basis data'}</h3>
              <Database data={c} en={en}/>
            </section>
          </div>
        </section>
      </div></div>
      <CaseWave color="paper"/>
      <div className="case-band case-band--paper case-band--closing"><div className="shell">
        <section className="case-chapter" aria-labelledby="case-deep-title">
          <div className="case-chapter-head">
            <p className="case-chapter-no">04 / {en ? 'Engineering notes' : 'Catatan engineering'}</p>
            <h2 id="case-deep-title">{en ? 'Technical deep dive' : 'Pembahasan teknis'}</h2>
          </div>
          <AdaptiveGrid className="case-deep">{detail.map(([title, body, Icon], i) => <BentoCard className={'case-card--deep case-card--deep-' + i} key={title}>
            <CardTitle icon={Icon}>{title}</CardTitle><ExpandableText text={body} en={en}/>
          </BentoCard>)}</AdaptiveGrid>
        </section>
        <AdaptiveGrid className="case-closing-grid">
          <BentoCard className="case-card--deployment">
            <h2><Rocket className="case-card-icon" size={19} strokeWidth={1.7} aria-hidden="true"/>Deployment</h2><ExpandableText text={c.deployment} en={en}/>
          </BentoCard>
          <BentoCard className="case-card--outcome">
            <h2><TrendingUp className="case-card-icon" size={19} strokeWidth={1.7} aria-hidden="true"/>{en ? 'Project outcomes' : 'Hasil proyek'}</h2><ExpandableText text={c.outcome} en={en}/>
          </BentoCard>
        </AdaptiveGrid>
      </div></div>
      <CaseWave color="ink"/>
      <div className="case-band case-band--ink case-band--navigation"><div className="shell">
      <nav className="case-navigation" aria-label={en ? 'Case study navigation' : 'Navigasi studi kasus'}>
        <a href={pathFor(en,prev.slug)}><ArrowLeft size={18} aria-hidden="true"/><span>{en ? 'Previous project' : 'Proyek sebelumnya'}<strong>{prev.title}</strong></span></a>
        <a href={pathFor(en,next.slug)}><span>{en ? 'Next project' : 'Proyek berikutnya'}<strong>{next.title}</strong></span><ArrowUpRight size={18} aria-hidden="true"/></a>
      </nav>
      </div></div>
    </div>
  </article>
}
