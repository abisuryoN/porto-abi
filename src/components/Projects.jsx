import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  SiBootstrap,
  SiCodeigniter,
  SiJavascript,
  SiLaravel,
  SiMysql,
  SiPhp,
  SiReact,
  SiVite,
} from 'react-icons/si';
import { useLanguage } from '../context/LanguageContext';
import { projectsData } from '../data/projectsData';

// Same treatment as the skills table: each mark in its own brand colour, so the
// stack reads as the real tools instead of a row of grey glyphs.
const MARKS = {
  PHP: { Icon: SiPhp, color: '#777BB4' },
  Laravel: { Icon: SiLaravel, color: '#FF2D20' },
  MySQL: { Icon: SiMysql, color: '#4479A1' },
  'React.js': { Icon: SiReact, color: '#61DAFB' },
  Vite: { Icon: SiVite, color: '#646CFF' },
  JavaScript: { Icon: SiJavascript, color: '#F7DF1E' },
  'CodeIgniter 4': { Icon: SiCodeigniter, color: '#EF4223' },
  Bootstrap: { Icon: SiBootstrap, color: '#7952B3' },
};

/**
 * The projects as a carousel: one system at a time, its real screen on one side
 * and the note that goes with it on the other. A single action per project - the
 * live demo - because a portfolio is a shop window, not a repository.
 */
export default function Projects() {
  const { t } = useLanguage();
  const { projects } = t;
  const [index, setIndex] = useState(0);
  // The start of the touch is a ref, not state: touchstart and touchend land in
  // the same tick, so a state update would not be visible to the second handler.
  const touchStart = useRef(0);

  // The copy comes from the locale and the facts from the data file: title and
  // description follow the chosen language, the demo URL, the screen and the
  // stack do not change.
  const items = projects.items.map((item, i) => ({
    ...projectsData[i],
    ...item,
  }));
  const last = items.length - 1;

  // A slide that is not on screen is hidden, and a hidden image is never lazy
  // loaded by the browser. So the neighbours are warmed a step ahead, and the
  // next screen is already decoded when the reader asks for it.
  useEffect(() => {
    [projectsData[index + 1], projectsData[index - 1]].forEach((project) => {
      if (project) new Image().src = project.image;
    });
  }, [index]);

  // Clamped rather than wrapping: a carousel that jumps from the fifth project
  // back to the first slides across four screens in one move and reads as a
  // glitch. At either end the arrow says so by going quiet.
  const go = (direction) => {
    setIndex((current) => Math.min(last, Math.max(0, current + direction)));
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
    touchStart.current = event.changedTouches[0].clientX;
  };

  const onTouchEnd = (event) => {
    const delta = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(delta) < 44) return;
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
          aria-roledescription="carousel"
          aria-label={projects.title}
          onKeyDown={onKeyDown}
        >
          <div className="proj-viewport" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <ul className="proj-track" style={{ '--i': index }}>
              {items.map((project, i) => {
                const shown = i === index;

                return (
                  <li
                    className="proj-slide"
                    key={project.id}
                    aria-roledescription="slide"
                    aria-label={`${i + 1} ${projects.counterOf} ${items.length}`}
                    aria-hidden={!shown}
                    inert={!shown ? true : undefined}
                  >
                    <figure className="proj-shot">
                      <img
                        src={project.image}
                        alt={`${projects.shotAlt} ${project.title}`}
                        width={1280}
                        height={800}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        draggable="false"
                      />
                    </figure>

                    <div className="proj-copy">
                      <h3 className="proj-name">{project.title}</h3>
                      <p className="proj-desc">{project.fullDesc}</p>

                      <ul className="proj-stack">
                        {project.techStack.map((tech) => {
                          const mark = MARKS[tech];
                          const Mark = mark?.Icon;

                          return (
                            <li className="proj-tech" key={tech}>
                              {Mark && (
                                <Mark
                                  className="proj-tech-mark"
                                  style={{ color: mark.color }}
                                  aria-hidden="true"
                                />
                              )}
                              {tech}
                            </li>
                          );
                        })}
                      </ul>

                      <a
                        className="proj-demo"
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {projects.demo}
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </a>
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
