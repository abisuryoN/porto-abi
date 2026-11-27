import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// Kept in one place: the CSS transition, the input lock and the close timing all
// have to agree, otherwise a second click lands mid-flip and the leaves desync.
const FLIP_MS = 820;
const SINGLE_PAGE_QUERY = '(max-width: 640px)';

const pad = (value) => String(value).padStart(2, '0');

/**
 * Below 640px two pages side by side leave the photographs too small to read, so
 * the book switches to one page at a time. The leaf model is derived from the
 * same page list either way.
 */
function useSinglePage() {
  const [single, setSingle] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(SINGLE_PAGE_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(SINGLE_PAGE_QUERY);
    const onChange = () => setSingle(query.matches);

    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return single;
}

function PhotoPage({ page, side }) {
  return (
    <figure className="bk-page bk-photo" data-side={side}>
      <div className="bk-img">
        <img src={page.src} alt={page.alt} loading="lazy" draggable="false" />
      </div>
      <figcaption className="bk-caption">
        <span className="bk-caption-text">
          <span className="bk-caption-title">{page.title}</span>
          <span className="bk-caption-meta">{page.meta}</span>
        </span>
        {/* A folio, not a decorative index: the page's own number in the book. */}
        <span className="bk-folio">{page.number}</span>
      </figcaption>
    </figure>
  );
}

function CoverPage({ teaching, onOpen }) {
  return (
    <div className="bk-page bk-cover">
      <button type="button" className="cover-open" onClick={onOpen} aria-label={teaching.openLabel}>
        <span className="cover-frame">
          <span className="cover-kicker">{teaching.coverKicker}</span>
          <span className="cover-title">{teaching.coverTitle}</span>
          <span className="cover-rule" aria-hidden="true" />
          <span className="cover-sub">{teaching.coverSub}</span>
          <span className="cover-foot">
            <span className="cover-hint">{teaching.coverHint}</span>
            <span className="cover-range">{teaching.coverRange}</span>
          </span>
        </span>
      </button>
    </div>
  );
}

function BackPage({ teaching, open }) {
  return (
    <div className="bk-page bk-back">
      {/* Nothing on the back cover is read until the book is actually open: while
          it is shut that face is turned away from the reader. */}
      {open && (
        <div className="bk-back-inner">
          <span className="bk-back-title">{teaching.backTitle}</span>
          <span className="bk-back-note">{teaching.backNote}</span>
        </div>
      )}
    </div>
  );
}


/**
 * The teaching photographs bound as a book: a cover that swings open on the
 * spine, two pages per spread, and a last flip that shuts the book again instead
 * of leaving a blank page behind.
 */
export default function TeachingBook() {
  const { t } = useLanguage();
  const { teaching } = t;
  const single = useSinglePage();

  const sectionRef = useRef(null);
  const lockRef = useRef(false);
  const touchRef = useRef({ x: 0, swiped: false });
  const [page, setPage] = useState({ single, spread: 0 });
  const [closing, setClosing] = useState(false);
  const [inView, setInView] = useState(false);

  const pages = useMemo(() => {
    const photos = teaching.tiles.map((tile, index) => ({
      kind: 'photo',
      src: `/images/teaching/kegiatan-${index + 1}.jpg`,
      number: index + 1,
      title: tile.values[1],
      meta: `${tile.values[0]} · ${tile.values[2]} · ${tile.datePlace[0]}`,
      alt: tile.values.join(' · '),
    }));

    return [{ kind: 'cover' }, ...photos, { kind: 'back' }];
  }, [teaching.tiles]);

  const leaves = useMemo(() => {
    if (single) return pages.map((page) => ({ front: page, back: null }));

    return Array.from({ length: Math.ceil(pages.length / 2) }, (_, index) => ({
      front: pages[index * 2],
      back: pages[index * 2 + 1] || null,
    }));
  }, [pages, single]);

  // The last rest position that still shows a photograph. One step past it the
  // book closes rather than turning to an empty page.
  const photoCount = pages.length - 2;
  const lastSpread = single ? photoCount : Math.ceil(photoCount / 2);
  // The spread is stored together with the layout it belongs to, so switching
  // between two pages and one page falls back to the closed cover without an
  // effect that would cascade a second render.
  const spread = page.single === single ? page.spread : 0;
  const open = spread > 0;

  const step = useCallback(
    (direction) => {
      if (lockRef.current) return;

      const from = page.single === single ? page.spread : 0;
      lockRef.current = true;

      // Past the last photograph the book shuts instead of turning to a blank
      // page: every leaf falls back, the front cover landing last.
      if (direction > 0 && from === lastSpread) {
        setClosing(true);
        setPage({ single, spread: 0 });

        window.setTimeout(() => {
          setClosing(false);
          lockRef.current = false;
        }, FLIP_MS + 160);
        return;
      }

      let to = from;
      if (direction > 0) to = Math.min(from + 1, lastSpread);
      else if (from > 0) to = from - 1;

      setPage({ single, spread: to });
      window.setTimeout(() => {
        lockRef.current = false;
      }, FLIP_MS + 60);
    },
    [lastSpread, page, single],
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.45 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Arrow keys only while the book is open and on screen, and never while the
  // visitor is typing somewhere else.
  useEffect(() => {
    if (!inView || !open) return undefined;

    const onKeyDown = (event) => {
      const target = event.target;
      const tag = target instanceof HTMLElement ? target.tagName : '';

      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        setPage({ single, spread: 0 });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inView, open, single, step]);

  const onTouchStart = (event) => {
    touchRef.current = { x: event.changedTouches[0].clientX, swiped: false };
  };

  const onTouchEnd = (event) => {
    const delta = event.changedTouches[0].clientX - touchRef.current.x;
    if (Math.abs(delta) < 44) return;

    touchRef.current.swiped = true;
    window.setTimeout(() => {
      touchRef.current.swiped = false;
    }, 400);
    step(delta < 0 ? 1 : -1);
  };

  // A swipe also fires a click on the page zone underneath; swallow that one so
  // the book does not turn twice.
  const zoneTap = (direction) => {
    if (touchRef.current.swiped) return;
    step(direction);
  };

  const renderPage = (page, side) => {
    if (!page) return <div className="bk-page bk-blank" aria-hidden="true" />;
    if (page.kind === 'cover') return <CoverPage teaching={teaching} onOpen={() => step(1)} />;
    if (page.kind === 'back') return <BackPage teaching={teaching} open={open} />;

    return <PhotoPage page={page} side={side} />;
  };

  return (
    <section id="teaching" className="book-section" ref={sectionRef}>
      <div className="shell">
        <div className="book-head reveal">
          <h2 className="h2">{teaching.title}</h2>
          <p className="book-desc">{teaching.desc}</p>
        </div>

        <div className="book-wrap reveal" data-open={open} data-single={single}>
          <div className="book-viewport">
            <div
              className="book"
              data-open={open}
              data-single={single}
              data-closing={closing}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <span className="book-stack" aria-hidden="true" />

              {leaves.map((leaf, index) => {
                const flipped = index < spread;
                // Only the two faces actually lying open are read aloud or
                // reachable by Tab; the rest of the block stays hidden.
                const frontShown = index === spread;
                const backShown = index === spread - 1;

                return (
                  <div
                    className="leaf"
                    key={index}
                    data-flipped={flipped}
                    style={{
                      '--i': index,
                      '--n': leaves.length,
                      zIndex: flipped ? 40 + index : 40 - index,
                    }}
                  >
                    <div
                      className="leaf-face leaf-front"
                      aria-hidden={!frontShown}
                      inert={!frontShown ? true : undefined}
                    >
                      {renderPage(leaf.front, 'right')}
                    </div>
                    <div
                      className="leaf-face leaf-back"
                      aria-hidden={!backShown}
                      inert={!backShown ? true : undefined}
                    >
                      {renderPage(leaf.back, 'left')}
                    </div>
                  </div>
                );
              })}
            </div>

            {open && (
              <>
                <button
                  type="button"
                  className="book-zone book-zone-prev"
                  onClick={() => zoneTap(-1)}
                  aria-label={teaching.prevLabel}
                />
                <button
                  type="button"
                  className="book-zone book-zone-next"
                  onClick={() => zoneTap(1)}
                  aria-label={teaching.nextLabel}
                />
              </>
            )}
          </div>

          <div className="book-controls">
            <button
              type="button"
              className="book-btn"
              onClick={() => zoneTap(-1)}
              disabled={!open}
              aria-label={teaching.prevLabel}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>

            <p className="book-count" aria-live="polite">
              {open ? `${pad(spread)} / ${pad(lastSpread)}` : `— / ${pad(lastSpread)}`}
            </p>

            <button
              type="button"
              className="book-btn"
              onClick={() => zoneTap(1)}
              aria-label={open ? teaching.nextLabel : teaching.openLabel}
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
