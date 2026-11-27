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
 * Every mark at its own brand colour, so the table reads as the real thing
 * rather than a row of grey glyphs. HTML & CSS share a row and keep both marks.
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

        <table className="skills-table">
          <caption className="skills-caption">{skills.title}</caption>
          <thead>
            <tr>
              <th scope="col">{skills.columns.tech}</th>
              <th scope="col">{skills.columns.kind}</th>
            </tr>
          </thead>
          <tbody>
            {skills.items.map((item) => {
              const marks = MARKS[item.name] || [{ Icon: CodeXml, color: '#9a9a9a' }];

              return (
                <tr key={item.name}>
                  <th scope="row">
                    <span className="skills-cell">
                      <span className="skills-logo" aria-hidden="true">
                        {marks.map((mark) => {
                          const { Icon, color } = mark;

                          return <Icon key={color} style={{ color }} />;
                        })}
                      </span>
                      <span className="skills-name">{item.name}</span>
                    </span>
                  </th>
                  <td className="skills-kind" data-kind={item.kind}>
                    {skills.kinds[item.kind]}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
