import {
  SiCodeigniter,
  SiComposer,
  SiCss,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiLaragon,
  SiLaravel,
  SiMysql,
  SiPhp,
  SiReact,
  SiVite,
} from 'react-icons/si';
import { FaJava } from 'react-icons/fa';
import { CodeXml } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Every mark at its own brand colour, so the list reads as the real thing
 * rather than a row of grey glyphs. HTML & CSS share a chip and keep both marks.
 */
const MARKS = {
  PHP: [{ Icon: SiPhp, className: 'mark-SiPhp' }],
  Java: [{ Icon: FaJava, className: 'mark-FaJava' }],
  JavaScript: [{ Icon: SiJavascript, className: 'mark-SiJavascript' }],
  'HTML & CSS': [
    { Icon: SiHtml5, className: 'mark-SiHtml5' },
    { Icon: SiCss, className: 'mark-SiCss' },
  ],
  Laravel: [{ Icon: SiLaravel, className: 'mark-SiLaravel' }],
  'CodeIgniter 4': [{ Icon: SiCodeigniter, className: 'mark-SiCodeigniter' }],
  'React.js': [{ Icon: SiReact, className: 'mark-SiReact' }],
  MySQL: [{ Icon: SiMysql, className: 'mark-SiMysql' }],
  Git: [{ Icon: SiGit, className: 'mark-SiGit' }],
  GitHub: [{ Icon: SiGithub, className: 'mark-SiGithub' }],
  Vite: [{ Icon: SiVite, className: 'mark-SiVite' }],
  Composer: [{ Icon: SiComposer, className: 'mark-SiComposer' }],
  'VS Code': [{ Icon: CodeXml, className: 'mark-CodeXml' }],
  Laragon: [{ Icon: SiLaragon, className: 'mark-SiLaragon' }],
};

/**
 * The four kinds, in reading order: what you write, what you build on, where the
 * data sits, what you build with. Each one is a box of the grid, so the whole
 * stack is read as four labelled groups instead of eleven table rows of scrolling.
 */
const GROUPS = ['language', 'framework', 'database', 'tool'];

export default function Skills({ children }) {
  const { t } = useLanguage();
  const { skills } = t;

  return (
    <section id="skills" className="skills-section">
      <div className="shell">
        <div className="skills-head">
          <h2 className="h2">{skills.title}</h2>
          <p className="skills-note">{skills.note}</p>
        </div>

        <dl className="skills-grid">
          {GROUPS.map((kind) => {
            const items = skills.items.filter((item) => item.kind === kind);
            if (!items.length) return null;

            return (
              <div className="skills-card" key={kind}>
                <dt className="skills-card-title">{skills.groups[kind]}</dt>
                <dd className="skills-card-items">
                  <ul className="skills-list">
                    {items.map((item) => {
                      const marks = MARKS[item.name] || [{ Icon: CodeXml, className: 'mark-CodeXml' }];

                      return (
                        <li className="skills-item" key={item.name}>
                          <span className="skills-item-mark" aria-hidden="true">
                            {marks.map((mark) => {
                              const { Icon, className } = mark;

                              return <Icon key={className} className={className} />;
                            })}
                          </span>
                          {item.name}
                        </li>
                      );
                    })}
                  </ul>
                </dd>
              </div>
            );
          })}
        </dl>
        {children}
      </div>
    </section>
  );
}
