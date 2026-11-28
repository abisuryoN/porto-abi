import {
  SiCodeigniter,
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
} from 'react-icons/si';
import { CodeXml } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Every mark at its own brand colour, so the list reads as the real thing
 * rather than a row of grey glyphs. HTML & CSS share a chip and keep both marks.
 */
const MARKS = {
  PHP: [{ Icon: SiPhp, color: '#777BB4' }],
  JavaScript: [{ Icon: SiJavascript, color: '#F7DF1E' }],
  'HTML & CSS': [
    { Icon: SiHtml5, color: '#E34F26' },
    { Icon: SiCss, color: '#1572B6' },
  ],
  Laravel: [{ Icon: SiLaravel, color: '#FF2D20' }],
  'CodeIgniter 4': [{ Icon: SiCodeigniter, color: '#EF4223' }],
  'React.js': [{ Icon: SiReact, color: '#61DAFB' }],
  MySQL: [{ Icon: SiMysql, color: '#4479A1' }],
  Git: [{ Icon: SiGit, color: '#F05032' }],
  GitHub: [{ Icon: SiGithub, color: '#ffffff' }],
  'VS Code': [{ Icon: CodeXml, color: '#3FA9F5' }],
  Laragon: [{ Icon: SiLaragon, color: '#4FA8E0' }],
};

/**
 * The four kinds, in reading order: what you write, what you build on, where the
 * data sits, what you build with. Each one is a box of the grid, so the whole
 * stack is read as four labelled groups instead of eleven table rows of scrolling.
 */
const GROUPS = ['language', 'framework', 'database', 'tool'];

export default function Skills() {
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
                      const marks = MARKS[item.name] || [{ Icon: CodeXml, color: '#9a9a9a' }];

                      return (
                        <li className="skills-item" key={item.name}>
                          <span className="skills-item-mark" aria-hidden="true">
                            {marks.map((mark) => {
                              const { Icon, color } = mark;

                              return <Icon key={color} style={{ color }} />;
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
      </div>
    </section>
  );
}
