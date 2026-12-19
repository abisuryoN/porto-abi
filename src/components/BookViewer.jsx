import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

const MIN = 1;
const MAX = 3;
const STEP = 0.5;

/**
 * One photograph, taken off the page and held up to the light.
 *
 * The picture is sized by `--z` instead of being scaled with a transform: the
 * stage scrolls, so a zoomed photograph can be panned with a trackpad, a wheel or
 * a swipe instead of sitting pinned to the middle with its edges out of reach.
 * It is portalled to the body because a fixed overlay inside the book's 3D scene
 * would be clipped by the page that owns it.
 */
export default function BookViewer({ photo, labels, onClose }) {
  const [zoom, setZoom] = useState(1);
  const dialogRef = useRef(null);
  const stageRef = useRef(null);
  const closeRef = useRef(null);
  const returnRef = useRef(null);

  const zoomBy = useCallback((delta) => {
    setZoom((current) => Math.min(MAX, Math.max(MIN, +(current + delta).toFixed(2))));
  }, []);

  // The page behind the viewer does not scroll, and the width of the scrollbar it
  // gives up is handed back as padding so nothing underneath shifts sideways.
  useEffect(() => {
    returnRef.current = document.activeElement;

    const { overflow, paddingRight } = document.body.style;
    const gap = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;

    const dialog = dialogRef.current;
    dialog.showModal();
    closeRef.current?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;

      if (returnRef.current instanceof HTMLElement) returnRef.current.focus();
    };
  }, []);

  // Escape shuts the viewer before the book hears it; +/- and 0 work without
  // hunting for the buttons.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomBy(STEP);
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        zoomBy(-STEP);
      } else if (event.key === '0') {
        event.preventDefault();
        setZoom(MIN);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, zoomBy]);

  // The dark ground is the close button, as it is in every viewer: a click that
  // lands on the backdrop itself, not on the photograph, shuts the viewer.
  const onBackdrop = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  return createPortal(
    <dialog ref={dialogRef}
      className="lb"
      onCancel={onClose}
      aria-modal="true"
      aria-label={photo.alt}
      onMouseDown={onBackdrop}
    >
      <div className="lb-stage" ref={stageRef} style={{ '--z': zoom }} onMouseDown={onBackdrop}>
        <img className="lb-img" src={photo.src} alt={photo.alt} draggable="false" />
      </div>

      <button
        type="button"
        ref={closeRef}
        className="lb-close"
        onClick={onClose}
        aria-label={labels.close}
      >
        <X size={20} aria-hidden="true" />
      </button>

      <div className="lb-bar">
        <button
          type="button"
          className="lb-btn"
          onClick={() => zoomBy(-STEP)}
          disabled={zoom <= MIN}
          aria-label={labels.zoomOut}
        >
          <ZoomOut size={18} aria-hidden="true" />
        </button>

        <span className="lb-zoom" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>

        <button
          type="button"
          className="lb-btn"
          onClick={() => zoomBy(STEP)}
          disabled={zoom >= MAX}
          aria-label={labels.zoomIn}
        >
          <ZoomIn size={18} aria-hidden="true" />
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
