import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { projectsData } from '../data/projectsData';
import ProjectModal from './ProjectModal';

export default function Projects() {
  const { t } = useLanguage();
  const [selectedProject, setSelectedProject] = useState(null);
  const { projects } = t;

  const items = projects.items.map((item, index) => ({
    ...item,
    ...projectsData[index]
  }));

  return (
    <section id="projects" className="projects-section">
      <div className="shell">
        <div className="projects-head reveal">
          <h2 className="h2">{projects.title}</h2>
          <p className="projects-subtitle">{projects.subtitle}</p>
        </div>

        <ul className="projects-list">
          {items.map((project, index) => (
            <li
              className={`project reveal${index === 0 ? ' project-lead' : ''}`}
              key={project.id}
            >
              <h3 className="project-name">{project.title}</h3>
              <p className="project-desc">{project.shortDesc}</p>
              <p className="project-tech">{project.techStack.join(' · ')}</p>
              <button
                type="button"
                className="project-open"
                onClick={() => setSelectedProject(project)}
                aria-label={`${projects.open}: ${project.title}`}
              >
                {projects.open}
                <span aria-hidden="true">↗</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <ProjectModal
        project={selectedProject}
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
