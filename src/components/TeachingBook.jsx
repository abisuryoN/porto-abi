import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { teachingPhotos } from '../data/teachingPhotos';
import PhotoLightbox from './PhotoLightbox';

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

/**
 * One photograph, and nothing else: the album has no captions and no folio, so the
 * picture is the whole page and the paper margin around it is the only frame.
 *
 * `active` keeps the browser from fetching forty-odd originals at once - only the
 * leaves near the spread carry an <img>, the rest are blank paper until the book
 * reaches them.
 */
function PhotoPage({ page, side, active, onZoom, zoomLabel }) {
  return (
    <figure className="bk-page bk-photo" data-side={side}>
      <div className="bk-img">
        {active && (
          <img
            src={page.src}
            alt={page.alt}
            decoding="async"
            draggable="false"
            role="button"
            tabIndex={0}
            aria-label={zoomLabel}
            onClick={onZoom}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onZoom();
              }
            }}
          />
        )}
      </div>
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
  const [closing, setClosing] = useState(null);
  const [inView, setInView] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [overPhoto, setOverPhoto] = useState(false);

  // Every photograph in the folder, in the order the manifest lists it. No title
  // and no date: the book is an album, and the only caption left is the page's
  // position in the count under it.
  const pages = useMemo(() => {
    const photos = teachingPhotos.map((file, index) => ({
      kind: 'photo',
      src: `/images/teaching/${file}`,
      number: index + 1,
      alt: `${teaching.photoAlt} ${index + 1}`,
    }));

    return [{ kind: 'cover' }, ...photos, { kind: 'back' }];
  }, [teaching.photoAlt]);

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
  // While the book is shutting, the leaves still in the air belong to the spread it
  // shut from, not to the cover they are falling towards: the photographs are
  // mounted from there until the cascade lands.
  const focus = closing ?? spread;

  // Shutting the book: every leaf falls back, the front cover landing last. The
  // spread it shuts from is remembered for as long as the cascade runs - the leaves
  // still in the air belong to that spread, and their photographs have to stay
  // mounted until they land or the book blinks to bare paper.
  const shut = useCallback(
    (from) => {
      if (lockRef.current || from === 0) return;

      lockRef.current = true;
      setClosing(from);
      setPage({ single, spread: 0 });

      window.setTimeout(() => {
        setClosing(null);
        lockRef.current = false;
      }, FLIP_MS + 160);
    },
    [single],
  );

  const step = useCallback(
    (direction) => {
      if (lockRef.current) return;

      const from = page.single === single ? page.spread : 0;

      // Past the last photograph the book shuts instead of turning to a blank page.
      if (direction > 0 && from === lastSpread) {
        shut(from);
        return;
      }

      lockRef.current = true;

      let to = from;
      if (direction > 0) to = Math.min(from + 1, lastSpread);
      else if (from > 0) to = from - 1;

      setPage({ single, spread: to });
      window.setTimeout(() => {
        lockRef.current = false;
      }, FLIP_MS + 60);
    },
    [lastSpread, page, shut, single],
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
  // visitor is typing somewhere else. With a photograph held up in the viewer the
  // arrows belong to the viewer, so the book stops listening altogether.
  useEffect(() => {
    if (!inView || !open || lightbox) return undefined;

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
        // Same cascade as the last turn: snapping the leaves home unmounts their
        // photographs in the same frame and the book flashes to bare paper.
        shut(spread);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inView, lightbox, open, shut, spread, step]);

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

  // The turn zones sit above the pages, so a click never reaches the photograph
  // itself; the point is hit-tested instead. Over a picture the click opens the
  // viewer, anywhere else on that half of the book it turns the page.
  const photoAtPoint = (event) => {
    if (typeof event?.clientX !== 'number') return null;

    const hit = document.elementsFromPoint(event.clientX, event.clientY).find((node) => {
      if (node.tagName !== 'IMG' || !node.closest('.bk-photo')) return false;
      // A leaf turned away from the reader can still sit under the pointer; its
      // picture is not the one being looked at, so it never opens.
      return node.closest('.leaf-face')?.getAttribute('aria-hidden') !== 'true';
    });

    return hit ? { src: hit.currentSrc || hit.src, alt: hit.alt } : null;
  };

  const onZoneTap = (direction, event) => {
    if (touchRef.current.swiped) return;

    const photo = photoAtPoint(event);
    if (photo) {
      setLightbox(photo);
      return;
    }

    step(direction);
  };

  // The zone keeps the `pointer` cursor, so it has to be told when a photograph is
  // under it - otherwise nothing on the page looks like it can be opened. One hit
  // test per frame at most: `elementsFromPoint` forces layout, and a mouse fires
  // far more moves than a screen can show.
  const trackRef = useRef(0);
  const trackPhoto = (event) => {
    if (event.pointerType === 'touch' || trackRef.current) return;

    const { clientX, clientY } = event;
    trackRef.current = window.requestAnimationFrame(() => {
      trackRef.current = 0;
      setOverPhoto(Boolean(photoAtPoint({ clientX, clientY })));
    });
  };

  useEffect(() => () => window.cancelAnimationFrame(trackRef.current), []);

  const renderPage = (page, side, index) => {
    if (!page) return <div className="bk-page bk-blank" aria-hidden="true" />;
    if (page.kind === 'cover') return <CoverPage teaching={teaching} onOpen={() => step(1)} />;
    if (page.kind === 'back') return <BackPage teaching={teaching} open={open} />;

    // The window of mounted leaves is lopsided on purpose: one leaf ahead of the
    // spread, two behind it. The extra leaf behind is the page that gets uncovered
    // while the leaf above it is still being carried over - unmount it at the
    // moment of the turn and the left half of the book blinks to bare paper. On
    // the way back it is the page already lying under the turning leaf, so it has
    // to be loaded before the flip starts rather than at the click. Anything
    // further out stays blank until the book reaches it.
    return (
      <PhotoPage
        page={page}
        side={side}
        active={index >= focus - 2 && index <= focus + 1}
        onZoom={() => setLightbox({ src: page.src, alt: page.alt })}
        zoomLabel={`${teaching.zoomLabel}: ${page.alt}`}
      />
    );
  };

  return (
    <section id="teaching" className="book-section" ref={sectionRef}>
      <div className="shell">
        <div className="book-head reveal">
          <h2 className="h2">{teaching.title}</h2>
          <p className="book-desc">{teaching.desc}</p>
        </div>

        <div className="book-wrap reveal" data-open={open} data-single={single}>
          <div
            className="book-viewport"
            onPointerMove={open ? trackPhoto : undefined}
            onPointerLeave={open ? () => setOverPhoto(false) : undefined}
          >
            <div
              className="book"
              data-open={open}
              data-single={single}
              data-closing={closing !== null}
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
                      {renderPage(leaf.front, 'right', index)}
                    </div>
                    <div
                      className="leaf-face leaf-back"
                      aria-hidden={!backShown}
                      inert={!backShown ? true : undefined}
                    >
                      {renderPage(leaf.back, 'left', index)}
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
                  onClick={(event) => onZoneTap(-1, event)}
                  data-zoom={overPhoto}
                  aria-label={teaching.prevLabel}
                />
                <button
                  type="button"
                  className="book-zone book-zone-next"
                  onClick={(event) => onZoneTap(1, event)}
                  data-zoom={overPhoto}
                  aria-label={teaching.nextLabel}
                />
              </>
            )}
          </div>

          <div className="book-controls">
            <button
              type="button"
              className="book-btn"
              onClick={(event) => onZoneTap(-1, event)}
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
              onClick={(event) => onZoneTap(1, event)}
              aria-label={open ? teaching.nextLabel : teaching.openLabel}
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {lightbox && (
        <PhotoLightbox
          photo={lightbox}
          labels={teaching.lightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </section>
  );
}
