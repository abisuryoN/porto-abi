import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import profile from '../assets/profile.png';
import { useLanguage } from '../context/LanguageContext';
import useMediaQuery from '../hooks/useMediaQuery';

function LetterParagraph({ text, index, active }) {
  return (
    <p className={active === index ? 'letter-para is-on' : 'letter-para'}>{text}</p>
  );
}

const pad = (value) => String(value).padStart(2, '0');

/**
 * The letter, set as an open book: the first paragraphs on the left page, the
 * rest and the index on the right, with the fold running down the middle.
 * Pointing at an entry picks that paragraph out of the spread — the rest steps
 * back, whether the paragraph it names sits on this page or the one beside it.
 */
function LetterSpread({ about }) {
  const [active, setActive] = useState(null);

  // Split at the spine, not at a fixed count: the letter is five paragraphs
  // today, and a sixth should land on the right page instead of overflowing.
  const half = Math.ceil(about.paragraphs.length / 2);
  const leftPage = about.paragraphs.slice(0, half);
  const rightPage = about.paragraphs.slice(half);

  return (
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
  );
}
/**
 * The same letter on a phone — and still an open book.
 *
 * Stacked, five paragraphs made the section a column three screens long, so the
 * text is poured into columns exactly one page wide (the browser does the
 * breaking, the way a typesetter would) and the spread slides along them two
 * pages at a time. The book is one fixed height, the fold runs down the middle,
 * and the index and the signature sit where the desktop puts them: at the end of
 * the letter, in reach of a turn.
 */
function PhoneLetter({ about }) {
  const flowRef = useRef(null);
  const touchRef = useRef(0);
  const [spreads, setSpreads] = useState(1);
  const [index, setIndex] = useState(0);

  // A percentage is not a legal column width, so the page is measured and
  // written back, then the columns are counted from what the text actually
  // needed. Run before paint: the first frame already shows two pages instead of
  // one long column.
  useLayoutEffect(() => {
    const flow = flowRef.current;
    if (!flow) return undefined;

    const measure = () => {
      const width = flow.clientWidth;
      if (!width) return;

      const page = Math.floor(width / 2);
      flow.style.setProperty('--mb-page', `${page}px`);

      // Counted from the last block, not from scrollWidth: scrollWidth rounds up
      // to a whole column and would promise a spread that holds nothing. The two
      // boxes are measured in the same (possibly sliding) frame, so the offset is
      // the column's, not the viewport's.
      const last = flow.lastElementChild;
      const used = last
        ? last.getBoundingClientRect().right - flow.getBoundingClientRect().left
        : page;
      const columns = Math.max(1, Math.ceil(used / page - 0.02));

      setSpreads(Math.max(1, Math.ceil(columns / 2)));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(flow);
    // The page's height changes with the address bar as well as its width, and a
    // taller page holds more text: the column count has to be re-read for that.
    window.addEventListener('resize', measure);
    // The webfont lands after the first paint and re-breaks every column.
    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [about]);

  // A narrower window means fewer spreads, and the index kept from the wider one
  // may now point past the end. Clamped on the way out instead of written back in
  // an effect: the stored turn can stay as it was, the reader never sees it.
  const view = Math.min(index, spreads - 1);

  // The turn: the spread travels exactly one book-width, so the next two
  // columns land where the last two were.
  useLayoutEffect(() => {
    const flow = flowRef.current;
    if (!flow) return undefined;

    const xPercent = -view * 100;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(flow, { xPercent });
      return undefined;
    }

    const tween = gsap.to(flow, {
      xPercent,
      duration: 0.62,
      ease: 'power3.inOut',
      overwrite: true,
    });

    return () => tween.kill();
  }, [view]);

  const step = (direction) => {
    setIndex(Math.min(Math.max(view + direction, 0), spreads - 1));
  };

  const onTouchStart = (event) => {
    touchRef.current = event.changedTouches[0].clientX;
  };

  const onTouchEnd = (event) => {
    const delta = event.changedTouches[0].clientX - touchRef.current;
    if (Math.abs(delta) < 44) return;
    step(delta < 0 ? 1 : -1);
  };

  // An entry names a paragraph, and that paragraph may be two turns away: the
  // entry takes the reader to the spread the paragraph starts on. Both boxes are
  // measured in the same (possibly sliding) frame, so the offset is the column's,
  // not the viewport's.
  const jumpTo = (position) => {
    const flow = flowRef.current;
    const paragraph = flow?.querySelectorAll('.mb-para')[position];
    if (!flow || !paragraph) return;

    const page = flow.clientWidth / 2;
    if (!page) return;

    const column = Math.round(
      (paragraph.getBoundingClientRect().left - flow.getBoundingClientRect().left) / page,
    );

    setIndex(Math.min(Math.max(Math.floor(column / 2), 0), spreads - 1));
  };

  return (
    <div className="mb-wrap reveal">
      <article className="mb-book">
        <div className="mb-viewport" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div className="mb-flow" ref={flowRef}>
            <header className="mb-head">
              <h2>{about.title}</h2>
              <p className="mb-date">{about.dateLine}</p>
            </header>

            {about.paragraphs.map((text) => (
              <p className="mb-para" key={text}>{text}</p>
            ))}

            <div className="mb-aside">
              <p className="mb-index-title">{about.indexLabel}</p>
              <ol className="mb-index">
                {about.index.map((entry, position) => (
                  <li key={entry}>
                    <button type="button" className="mb-index-item" onClick={() => jumpTo(position)}>
                      {entry}
                    </button>
                  </li>
                ))}
              </ol>

              <div className="mb-tear">
                <span>{about.tearNote}</span>
                <a href={about.downloadCvHref} download>{about.downloadCvLabel}</a>
              </div>
            </div>

            <div className="mb-sign">
              <img src={profile} alt={about.portraitAlt} loading="lazy" />
              <div>
                <div className="mb-sign-name">{about.signature}</div>
                <div className="mb-sign-role">{about.signRole}</div>
              </div>
            </div>
          </div>

          <span className="mb-spine" aria-hidden="true" />
        </div>
      </article>

      <div className="book-controls mb-controls">
        <button
          type="button"
          className="book-btn"
          onClick={() => step(-1)}
          disabled={view === 0}
          aria-label={about.prevLabel}
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </button>

        <p className="book-count" aria-live="polite">
          {pad(view + 1)} / {pad(spreads)}
        </p>

        <button
          type="button"
          className="book-btn"
          onClick={() => step(1)}
          disabled={view === spreads - 1}
          aria-label={about.nextLabel}
        >
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * One letter, two bindings: the open spread from 861px up, the same spread turned
 * two pages at a time below it. Chosen in one place so a phone never renders the
 * desktop sheet only to hide it.
 */
export default function About() {
  const { t } = useLanguage();
  const { about } = t;
  const compact = useMediaQuery('(max-width: 860px)');

  return (
    <section id="about" className="letter-section">
      <div className="shell">
        {compact ? <PhoneLetter about={about} /> : <LetterSpread about={about} />}
      </div>
    </section>
  );
}


