import { useState } from 'react';
import profile from '../assets/profile.png';
import { useLanguage } from '../context/LanguageContext';

/**
 * The letter, with an index in the margin. Pointing at an entry picks that
 * paragraph out of the page — the rest of the letter steps back so the chosen
 * one is the only thing being read.
 */
export default function About() {
  const { t } = useLanguage();
  const { about } = t;
  const [active, setActive] = useState(null);

  return (
    <section id="about" className="letter-section">
      <div className="shell">
        <article className="letter-sheet reveal">
          <h2>{about.title}</h2>
          <p className="letter-date">{about.dateLine}</p>

          <div className="letter-body" data-focus={active !== null}>
            {about.paragraphs.map((paragraph, index) => (
              <p
                key={paragraph}
                className={active === index ? 'letter-para is-on' : 'letter-para'}
              >
                {paragraph}
              </p>
            ))}
            <p className={active === about.paragraphs.length ? 'letter-para is-on' : 'letter-para'}>
              {about.noteBefore} <span className="mark">{about.noteMark}</span> {about.noteAfter}
            </p>
          </div>

          <aside className="letter-aside">
            <div className="letter-id">
              <div className="letter-portrait">
                <img src={profile} alt={about.portraitAlt} loading="lazy" />
              </div>
              <div className="letter-sign">
                <div className="letter-sign-name">{about.signature}</div>
                <div className="letter-sign-role">{about.signRole}</div>
              </div>
            </div>

            <nav className="letter-index" aria-label={about.indexLabel}>
              <p className="letter-index-title">{about.indexLabel}</p>
              <ol className="letter-index-list">
                {about.index.map((entry, index) => (
                  <li key={entry}>
                    <button
                      type="button"
                      className="letter-index-item"
                      data-active={active === index}
                      onMouseEnter={() => setActive(index)}
                      onMouseLeave={() => setActive(null)}
                      onFocus={() => setActive(index)}
                      onBlur={() => setActive(null)}
                      onClick={() => setActive(index)}
                    >
                      {entry}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="letter-tear">
              <span>{about.tearNote}</span>
              <a href={about.downloadCvHref} download>{about.downloadCvLabel}</a>
            </div>
          </aside>
        </article>
      </div>
    </section>
  );
}
