import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  SiBootstrap,
  SiCodeigniter,
  SiJavascript,
  SiLaravel,
  SiMysql,
  SiPhp,
  SiReact,
  SiHtml5, SiCss, SiChartdotjs,
} from 'react-icons/si';
import { useLanguage } from '../context/LanguageContext';
import { screen, pathFor } from '../data/projectsData';
import ProjectLinks from './ProjectLinks';

const MARKS = {
  PHP: SiPhp, 'Laravel 13': SiLaravel, MySQL: SiMysql, React: SiReact,
  JavaScript: SiJavascript, 'CodeIgniter 4': SiCodeigniter, Bootstrap: SiBootstrap,
  'Bootstrap 5': SiBootstrap, HTML: SiHtml5, CSS: SiCss, 'Chart.js': SiChartdotjs,
};

export default function Projects({ en, items }) {
  const { t } = useLanguage();
  const { projects } = t;
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);
  const last = items.length - 1;

  useLayoutEffect(() => {
    const origin = window.portfolioNavigation?.returning;
    let saved = origin?.carouselIndex;
    if (saved == null) {
      try { saved = Number(sessionStorage.getItem('portfolio-slide')); } catch { return; }
    }
    if (Number.isInteger(saved) && saved > 0 && saved <= last) {
      queueMicrotask(() => setIndex(saved));
    }
  }, [last]);

  // Clamped rather than wrapping: a carousel that jumps from the fifth project
  // back to the first slides across four screens in one move and reads as a
  // glitch. At either end the arrow says so by going quiet.
  const go = (direction) => {
    setIndex((current) => {
      const next = Math.min(last, Math.max(0, current + direction));
      try { sessionStorage.setItem('portfolio-slide', String(next)); } catch { /* Storage disabled. */ }
      return next;
    });
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    }
  };

  const onTouchStart = (event) => {
    touchStart.current = event.changedTouches[0];
  };

  const onTouchEnd = (event) => {
    const start = touchStart.current;
    if (!start) return;
    const end = event.changedTouches[0];
    const delta = end.clientX - start.clientX;
    if (Math.abs(delta) < 44 || Math.abs(delta) < Math.abs(end.clientY - start.clientY)) return;
    go(delta < 0 ? 1 : -1);
  };

  return (
    <section id="projects" className="projects-section">
      <div className="shell">
        <div className="projects-head reveal">
          <h2 className="h2">{projects.title}</h2>
          <p className="projects-subtitle">{projects.subtitle}</p>
        </div>

        <div
          className="proj-carousel reveal"
          role="group"
          tabIndex={0}
          aria-roledescription={en ? 'carousel' : 'karusel'}
          aria-label={projects.title}
          onKeyDown={onKeyDown}
        >
          <div className="proj-viewport" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <ul className="proj-track" style={index ? { '--i': index } : undefined}>
              {items.map((project, i) => {
                const shown = i === index;

                return (
                  <li
                    id={'project-slide-' + project.slug}
                    data-carousel-index={i}
                    className="proj-slide"
                    key={project.slug}
                    aria-roledescription={en ? 'slide' : 'salindia'}
                    aria-label={`${i + 1} ${projects.counterOf} ${items.length}`}
                    aria-hidden={!shown}
                    inert={!shown ? true : undefined}
                  >
                    <figure className="proj-shot">
                      <a href={pathFor(en, project.slug)} aria-label={(en ? 'Open case study' : 'Buka studi kasus') + ' ' + project.title}>
                      <img
                        src={screen(project)}
                        alt={project.alt}
                        width={1280}
                        height={800}
                        loading={shown && index > 0 ? 'eager' : 'lazy'}
                        draggable="false"
                      />
                      </a>
                    </figure>

                    <div className="proj-copy">
                      <h3 className="proj-name">{project.title}</h3>
                      <p className="proj-desc">{project.summary} {project.work}</p>

                      <ul className="proj-stack">
                        {project.stack.split(', ').map((tech) => {
                          const Mark = MARKS[tech];

                          return (
                            <li className="proj-tech" key={tech}>
                              {Mark && (
                                <Mark
                                  className={'proj-tech-mark mark-' + tech.split(/[ .]/)[0]}
                                  aria-hidden="true"
                                />
                              )}
                              {tech}
                            </li>
                          );
                        })}
                      </ul>

                      <ProjectLinks en={en} project={project}/>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="proj-controls">
            <button
              type="button"
              className="proj-btn"
              onClick={() => go(-1)}
              disabled={index === 0}
              aria-label={projects.prevLabel}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="proj-btn"
              onClick={() => go(1)}
              disabled={index === last}
              aria-label={projects.nextLabel}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>

            <p className="proj-count" aria-live="polite">
              {index + 1} {projects.counterOf} {items.length}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
