import useMediaQuery from '../hooks/useMediaQuery';
import { useEffect, useRef, useState } from 'react';
import { Plane } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

/**
 * The two school phases drawn as a flight path. The dots are the milestones and
 * the plane rides the rail at the reader's position in the page: it descends as
 * the section is scrolled down and climbs back when the page is scrolled up.
 */
export default function Education() {
  const { t } = useLanguage();
  const { education } = t;
  const timelineRef = useRef(null);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [passed, setPassed] = useState(0);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return undefined;

    const dots = Array.from(timeline.querySelectorAll('[data-rail-dot]'));

    // The rail is drawn between the first and the last milestone, so the plane
    // lands exactly on a dot at 0 and at 1 whatever the copy's height turns out
    // to be. Measured, not assumed.
    const measure = () => {
      const origin = timeline.getBoundingClientRect().top;
      const centres = dots.map((dot) => {
        const box = dot.getBoundingClientRect();
        return box.top + box.height / 2 - origin;
      });

      if (!centres.length) return;
      const first = centres[0];
      const last = centres[centres.length - 1];
      timeline.style.setProperty('--rail-top', `${first}px`);
      timeline.style.setProperty('--rail-len', `${Math.max(last - first, 1)}px`);
    };

    measure();

    // Reduced motion: park the plane on the last milestone, no scroll listener.
    if (reduced) {
      timeline.style.setProperty('--rail-progress', '1');
      setPassed(dots.length);
      return undefined;
    }

    let frame = 0;
    let counted = -1;

    const paint = () => {
      frame = 0;
      const rect = timeline.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      // 0 when the rail's top reaches 78% of the screen; 1 once the rail's foot
      // has climbed to roughly mid-screen. A pure function of scroll position,
      // so scrolling back up walks the plane back up the path.
      const progress = (viewport * 0.78 - rect.top) / (viewport * 0.23 + rect.height);
      const clamped = Math.min(1, Math.max(0, progress));
      timeline.style.setProperty('--rail-progress', clamped.toFixed(4));

      // A milestone lights once the plane has flown onto it; the first one stays
      // dark while the path has not started.
      const railTop = parseFloat(timeline.style.getPropertyValue('--rail-top')) || 0;
      const railLen = parseFloat(timeline.style.getPropertyValue('--rail-len')) || rect.height;
      const planeY = railTop + clamped * railLen;
      const next =
        clamped <= 0
          ? 0
          : dots.filter((dot) => {
              const box = dot.getBoundingClientRect();
              return box.top + box.height / 2 - rect.top <= planeY + 1;
            }).length;

      if (next !== counted) {
        counted = next;
        setPassed(next);
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(paint);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    // Web fonts change the copy's height after first paint.
    document.fonts?.ready.then(onResize).catch(() => {});

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced, education]);

  return (
    <section id="education" className="edu-section">
      <div className="shell edu-grid">
        <div className="edu-intro">
          <h2 className="h2 edu-title">{education.title}</h2>
          <p className="edu-note">{education.note}</p>
        </div>

        <div className="edu-timeline" ref={timelineRef}>
          <div className="edu-rail" aria-hidden="true">
            <span className="edu-rail-fill" />
            <span className="edu-plane">
              <Plane size={15} strokeWidth={2.2} />
            </span>
          </div>

          <ol className="edu-facts">
            {education.facts.map((fact, index) => (
              <li className="edu-fact" key={fact.big} data-passed={index < passed}>
                <span className="edu-dot" data-rail-dot aria-hidden="true" />
                <p className="edu-fact-big">{fact.big}</p>
                <p className="edu-fact-place">{fact.place}</p>
                <p className="edu-fact-detail">{fact.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
