import { useEffect, useRef } from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  SiCodeigniter,
  SiJavascript,
  SiLaravel,
  SiMysql,
  SiPhp,
  SiReact,
} from 'react-icons/si';
import cutout from '../assets/profile-cutout.png';
import SocialLinks from './SocialLinks';
import { useLanguage } from '../context/LanguageContext';

gsap.registerPlugin(ScrollTrigger);
// A phone's address bar slides away as the page scrolls; without this the
// trigger would re-measure on every one of those steps and the parallax would
// stutter each time the bar hides.
ScrollTrigger.config({ ignoreMobileResize: true });

// The portrait turns with the cursor and springs back when the cursor leaves.
// Yaw stays under 90deg so the flat cutout never turns edge-on and disappears;
// raise MAX_YAW towards 180 for a free spin.
const MAX_YAW = 26;
const MAX_PITCH = 12;
const EASE = 0.09;

// Tech marks printed around the portrait in their own brand colours, each at its
// own depth so the layer drifts at a slightly different speed than the photo.
// Placed in the paper either side of the figure, never over the face.
const MARKS = [
  { Icon: SiPhp, top: '15%', left: '9%', size: 40, color: '#777BB4' },
  { Icon: SiCodeigniter, top: '47%', left: '6%', size: 30, color: '#EF4223' },
  { Icon: SiReact, top: '76%', left: '13%', size: 28, color: '#149ECA' },
  { Icon: SiJavascript, top: '12%', left: '91%', size: 30, color: '#E8C81A' },
  { Icon: SiLaravel, top: '41%', left: '93%', size: 34, color: '#FF2D20' },
  { Icon: SiMysql, top: '70%', left: '89%', size: 32, color: '#4479A1' },
];

export default function Hero() {
  const { t } = useLanguage();
  const hero = t.hero;

  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const marksRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    if (!stage || !tilt) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;

    const render = () => {
      current.x += (target.x - current.x) * EASE;
      current.y += (target.y - current.y) * EASE;

      tilt.style.transform =
        'rotateX(' + current.y.toFixed(3) + 'deg) rotateY(' + current.x.toFixed(3) + 'deg)';

      if (marksRef.current) {
        // Written as `translate`, not `transform`: the scroll parallax owns the
        // transform of this layer, and the two properties add up instead of
        // overwriting each other.
        marksRef.current.style.translate =
          (-current.x * 1.5).toFixed(2) + 'px ' + (current.y * 1.2).toFixed(2) + 'px';
      }

      const settled =
        Math.abs(target.x - current.x) < 0.01 && Math.abs(target.y - current.y) < 0.01;

      if (settled) {
        current.x = target.x;
        current.y = target.y;
        frame = 0;
        return;
      }

      frame = requestAnimationFrame(render);
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const onPointerMove = (event) => {
      const rect = stage.getBoundingClientRect();
      const px = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1) - 0.5;
      const py = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1) - 0.5;
      target.x = px * 2 * MAX_YAW;
      target.y = -py * 2 * MAX_PITCH;
      kick();
    };

    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
      kick();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Depth on the way out. The sheet, the portrait and the marks leave the screen
  // at three different speeds, so scrolling the hero away reads as looking down
  // into a room rather than sliding one flat picture up. Only transform is
  // touched, and only while scrolling: at rest the hero is exactly the hero it
  // was.
  //
  // Every layer travels *up*, never down. The caption sits 20px above the paper's
  // bottom edge, and a downward drift would push it through that edge into view as
  // the section leaves; upward, the paper behind it simply takes its place.
  useEffect(() => {
    const section = heroRef.current;
    if (!section) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const mm = gsap.matchMedia();
    const trigger = { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.45 };

    const layers = ({ card, stage, marks }) => {
      gsap.to('.hero-card', { y: card, ease: 'none', scrollTrigger: trigger });
      gsap.to('.hero-stage', { y: stage, ease: 'none', scrollTrigger: trigger });
      gsap.to('.hero-marks', { y: marks, ease: 'none', scrollTrigger: trigger });
    };

    // The nearer the layer, the faster it goes. A phone has less room to travel
    // in, so the same depths are roughly halved.
    mm.add('(min-width: 861px)', () => layers({ card: -70, stage: -30, marks: -10 }));
    mm.add('(max-width: 860px)', () => layers({ card: -34, stage: -16, marks: -6 }));

    return () => mm.revert();
  }, []);

  return (
    <section id="home" className="hero" aria-label={hero.title} ref={heroRef}>
      <div className="shell hero-split">
        <div className="hero-card">
          <div className="hero-copy">
            <h1 className="hero-h1">{hero.title}</h1>
            <p className="hero-role">{hero.role}</p>
            <p className="hero-sentence">{hero.sentence}</p>
          </div>

          <div className="hero-notes">
            {hero.facts.map((fact) => (
              <p className="hero-note" key={fact.label}>
                <span className="hero-note-label">{fact.label}</span>
                <span>{fact.value}</span>
              </p>
            ))}
          </div>

          <p className="hero-stack">
            {hero.stack.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>

          <div className="hero-actions">
            <a className="btn btn-accent" href="#projects">
              {hero.ctaPrimary}
              <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
            </a>
            <a className="hero-cv" href={hero.cvHref} download>
              <Download size={15} strokeWidth={2.2} aria-hidden="true" />
              {hero.ctaSecondary}
            </a>
          </div>

          <div className="hero-foot">
            <span className="hero-place">{hero.place}</span>
            <SocialLinks items={hero.socials} />
          </div>
        </div>

        <div className="hero-stage" ref={stageRef}>
          <div className="hero-marks" ref={marksRef} aria-hidden="true">
            {MARKS.map((mark) => {
              // Destructured in the body, not the parameter list: the lint config
              // only exempts uppercase *variables*, and a JSX-only component reads
              // as unused to no-unused-vars.
              const { Icon, top, left, size, color } = mark;

              return (
                <span
                  key={top + left}
                  className="hero-mark"
                  style={{ top, left, color, '--mark-size': size + 'px' }}
                >
                  <Icon />
                </span>
              );
            })}
          </div>

          <span className="hero-floor" aria-hidden="true" />

          <div className="hero-tilt" ref={tiltRef}>
            <img
              className="hero-cutout"
              src={cutout}
              alt={hero.alt}
              loading="eager"
              decoding="async"
            />
          </div>

          <p className="hero-caption">{hero.caption}</p>
        </div>
      </div>
    </section>
  );
}
