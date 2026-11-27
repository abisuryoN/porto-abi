import { useState } from 'react';
import profile from '../assets/profile.png';
import { useLanguage } from '../context/LanguageContext';

function LetterParagraph({ text, index, active }) {
  return (
    <p className={active === index ? 'letter-para is-on' : 'letter-para'}>{text}</p>
  );
}

/**
 * The letter, set as an open book: the first paragraphs on the left page, the
 * rest and the index on the right, with the fold running down the middle.
 * Pointing at an entry picks that paragraph out of the spread — the rest steps
 * back, whether the paragraph it names sits on this page or the one beside it.
 */
export default function About() {
  const { t } = useLanguage();
  const { about } = t;
  const [active, setActive] = useState(null);

  // Split at the spine, not at a fixed count: the letter is five paragraphs
  // today, and a sixth should land on the right page instead of overflowing.
  const half = Math.ceil(about.paragraphs.length / 2);
  const leftPage = about.paragraphs.slice(0, half);
  const rightPage = about.paragraphs.slice(half);

  return (
    <section id="about" className="letter-section">
      <div className="shell">
        <article className="letter-sheet reveal">
          <div className="letter-head">
            <h2>{about.title}</h2>
            <p className="letter-date">{about.dateLine}</p>
          </div>

          <div className="letter-spread" data-focus={active !== null}>
            <div className="letter-page letter-page-left">
              <div className="letter-body">
                {leftPage.map((text, index) => (
                  <LetterParagraph key={text} text={text} index={index} active={active} />
                ))}
              </div>
            </div>

            <div className="letter-page letter-page-right">
              <div className="letter-body">
                {rightPage.map((text, index) => (
                  <LetterParagraph key={text} text={text} index={half + index} active={active} />
                ))}
              </div>

              <aside className="letter-aside">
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
            </div>

            {/* Signed at the foot of the first page, where a letter is signed.
                A sibling of the pages, not a child of the left one: stacked, it
                has to close the whole letter rather than break it in two. */}
            <div className="letter-sign-block">
              <div className="letter-portrait">
                <img src={profile} alt={about.portraitAlt} loading="lazy" />
              </div>
              <div className="letter-sign">
                <div className="letter-sign-name">{about.signature}</div>
                <div className="letter-sign-role">{about.signRole}</div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
