import { X, ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

const ProjectModal = ({ project, isOpen, onClose, techIcons }) => {
  const { t } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !project) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">{project.title}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label={t.projects.close}>
            <X size={22} />
          </button>
        </div>

        <div className="modal-content">
          <div className="modal-block">
            <h4 className="modal-label">{t.projects.descLabel}</h4>
            <p className="modal-desc">{project.fullDesc || project.shortDesc}</p>
          </div>

          <div className="modal-block">
            <h4 className="modal-label">{t.projects.tech}</h4>
            <div className="modal-tech">
              {(project.techStack || []).map((tech) => {
                const TechIcon = techIcons?.[tech];
                return (
                  <span key={tech} className="modal-tech-tag">
                    {TechIcon && <TechIcon.icon className={`${TechIcon.color}`} />}
                    {tech}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="modal-link-primary"
            >
              <ExternalLink size={18} />
              Live Demo
            </a>
          )}
          <button type="button" onClick={onClose} className="modal-link-secondary">
            {t.projects.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
