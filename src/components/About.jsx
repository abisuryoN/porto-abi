import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';
import useMediaQuery from '../hooks/useMediaQuery';

function LetterParagraph({ text, index, active }) {
  return (
    <p className={active === index ? 'letter-para is-on' : 'letter-para'}>{text}</p>
  );
}

const pad = (value) => String(value).padStart(2, '0');

// Kept in one place: the CSS transition and the lock that stops a second tap
// from starting a turn the paper has not finished.
const TURN_MS = 820;

/**
 * One face of the phone book: a one-page window onto the letter, shifted to the
 * column it has to show. Every face carries the whole text and lets the browser
 * set it into pages, so the letter is broken by a typesetter rather than by a
 * count — and a turn can carry real paper instead of sliding a strip of it.
 */
function LetterFlow({ about, column, linkPage }) {
  return (
    <div className="mb-flow" style={{ '--mb-col': column }}>
      <header className="mb-head">
        <h2>{about.title}</h2>
        <p className="mb-date">{about.dateLine}</p>
      </header>

      {about.paragraphs.map((text) => (
        <p className="mb-para" key={text}>{text}</p>
      ))}

      <div className="mb-aside">
        <div className="mb-tear">
          <span>{about.tearNote}</span>
          <a href={about.downloadCvHref} download tabIndex={column === linkPage ? 0 : -1}
             aria-hidden={column !== linkPage}>{about.downloadCvLabel}</a>
        </div>
      </div>

      <div className="mb-sign">
        <img src="/images/profile.png" alt={about.portraitAlt} loading="lazy" />
        <div>
          <div className="mb-sign-name">{about.signature}</div>
          <div className="mb-sign-role">{about.signRole}</div>
        </div>
      </div>
    </div>
  );
}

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
            <img src="/images/profile.png" alt={about.portraitAlt} loading="lazy" />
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
 * The same letter on a phone — and still a real book.
 *
 * Stacked, five paragraphs made the section a column three screens long, so the
 * text is poured into columns exactly one page wide (the browser does the
 * breaking, the way a typesetter would) and bound as a book with the fold down
 * the middle. A turn carries the right-hand page over the spine the way the
 * documentation book does: the paper lifts, swings and lands on the left,
 * uncovering the next leaf. Nothing slides sideways.
 *
 * Each face of each leaf is a one-page window onto that same flow, shifted to
 * the column it has to show — so the pages are still broken by the browser, but
 * what turns is a sheet of paper rather than a strip of text.
 */
function PhoneLetter({ about }) {
  const viewportRef = useRef(null);
  const lockRef = useRef(false);
  const touchRef = useRef(0);
  const [linkPage, setLinkPage] = useState(0);
  const [columns, setColumns] = useState(0);
  const [index, setIndex] = useState(0);

  // A percentage is not a legal column width, so the page is measured and
  // written back, then the columns are counted from what the text actually
  // needed. Run before paint: the first frame already shows two pages instead of
  // one long column.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const measure = () => {
      if (!viewport.isConnected) return;
      const width = viewport.clientWidth;
      if (!width) return;

      const page = Math.floor(width / 2);
      viewport.style.setProperty('--mb-page', `${page}px`);

      // Read back after the variable has landed, so the flow is already set at
      // the new page width. Counted from the last block, not from scrollWidth:
      // the blocks are full-width, so the last one's right edge is the end of the
      // last column the text reached.
      const flow = viewport.querySelector('.mb-flow');
      const last = flow?.lastElementChild;
      const used = last && flow
        ? last.getBoundingClientRect().right - flow.getBoundingClientRect().left
        : page;

      // Each face clips a copy of the whole letter. Only the page actually
      // displaying the download link should include it in the tab order.
      const link = flow.querySelector('.mb-tear a');
      setLinkPage(Math.floor((link.getBoundingClientRect().left - flow.getBoundingClientRect().left) / page));
      setColumns(Math.max(1, Math.ceil(used / page - 0.02)));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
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

  // Two columns to a spread, so an odd last column leaves the right-hand page
  // blank rather than hiding the text that is there.
  const spreads = Math.max(1, Math.ceil(columns / 2));

  // A narrower window means fewer spreads, and the turn kept from the wider one
  // may now point past the end. Clamped on the way out instead of written back in
  // an effect: the stored turn can stay as it was, the reader never sees it.
  const view = Math.min(index, spreads - 1);

  // Leaf j carries the right page of spread j on its front and the left page of
  // the spread after it on its back — the order a bound book has. The first page
  // is not on a leaf at all: it is the inside of the front cover.
  const leaves = useMemo(
    () => Array.from({ length: spreads }, (_, j) => ({ front: j * 2 + 1, back: j * 2 + 2 })),
    [spreads],
  );

  // One turn at a time. The lock is held for as long as the leaf is in the air,
  // so a second tap cannot start a turn from a spread the paper has not reached.
  const step = (direction) => {
    if (lockRef.current) return;

    const to = Math.min(Math.max(view + direction, 0), spreads - 1);
    if (to === view) return;

    setIndex(to);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lockRef.current = true;
    window.setTimeout(() => {
      lockRef.current = false;
    }, TURN_MS + 60);
  };

  const onTouchStart = (event) => {
    touchRef.current = event.changedTouches[0].clientX;
  };

  const onTouchEnd = (event) => {
    const delta = event.changedTouches[0].clientX - touchRef.current;
    if (Math.abs(delta) < 44) return;
    step(delta < 0 ? 1 : -1);
  };

  return (
    <div className="mb-wrap reveal">
      <article className="mb-book" tabIndex={0} aria-label={about.title}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            step(event.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
        <div
          className="mb-viewport"
          ref={viewportRef}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="mb-stage">
            {/* The inside of the front cover: the first page of the letter, in
                the left half, and the one page a turn never carries. */}
            <div
              className="mb-fixed"
              aria-hidden={view !== 0}
              inert={view !== 0 ? true : undefined}
            >
              <LetterFlow about={about} linkPage={linkPage} column={0} />
            </div>

            {leaves.map((leaf, j) => {
              const flipped = j < view;
              // Only the two faces actually lying open are read aloud or
              // reachable by Tab; the rest of the block stays hidden.
              const frontShown = j === view;
              const backShown = j === view - 1;
              // One leaf either side of the spread keeps its text: further out
              // the face is bare paper until the book reaches it.
              const carried = j >= view - 1 && j <= view + 1;

              return (
                <div
                  className="mb-leaf"
                  key={j}
                  data-flipped={flipped}
                  style={{
                    '--i': j,
                    '--n': leaves.length,
                    zIndex: flipped ? 40 + j : 40 - j,
                  }}
                >
                  <div
                    className="mb-face mb-face-front"
                    aria-hidden={!frontShown}
                    inert={!frontShown ? true : undefined}
                  >
                    {carried && leaf.front < columns && (
                      <LetterFlow about={about} linkPage={linkPage} column={leaf.front} />
                    )}
                  </div>

                  <div
                    className="mb-face mb-face-back"
                    aria-hidden={!backShown}
                    inert={!backShown ? true : undefined}
                  >
                    {carried && leaf.back < columns && (
                      <LetterFlow about={about} linkPage={linkPage} column={leaf.back} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <span className="mb-fold" aria-hidden="true" />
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


