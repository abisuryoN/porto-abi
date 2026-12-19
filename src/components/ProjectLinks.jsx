import { ArrowUpRight } from 'lucide-react'
import { pathFor } from '../data/projectsData'

export default function ProjectLinks({ project, en, detail = false }) {
  const demoLabel = project.login
    ? (en ? 'Sign-in page' : 'Halaman masuk')
    : (en ? 'Live Demo' : 'Demo langsung')
  return <>
    <div className="proj-actions">
      {!detail && <a className="proj-demo" href={pathFor(en, project.slug)}>
        {en ? 'View Case Study' : 'Lihat Studi Kasus'} <ArrowUpRight size={18} aria-hidden="true"/>
      </a>}
      <a className={detail ? 'proj-demo' : 'project-external'} href={project.repo || project.demo}
         target="_blank" rel="noopener noreferrer">
        {project.repo ? (project.slug === 'afbenesia' ? (en ? 'GitHub · restricted' : 'GitHub · terbatas') : 'GitHub') : demoLabel} <ArrowUpRight size={16} aria-hidden="true"/>
      </a>
    </div>
    {!detail && <p className="proj-status">{project.status}</p>}
  </>
}
