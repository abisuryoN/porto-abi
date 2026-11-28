import { useEffect, useRef, useState } from 'react';
import { BookOpen, FolderGit2, Home, Languages, Mail, UserRound } from 'lucide-react';
import avatar from '../assets/avatar.webp';
import { useLanguage } from '../context/LanguageContext';

// Past this much scroll the bar folds down to the portrait. It opens again on
// hover, or when anything inside it takes focus.
const FOLD_AT = 48;

/**
 * The bar a phone gets instead of the pill at the top: every part of the page a
 * reader would want, on one slab at the foot of the screen where a thumb can
 * reach it, each with the mark that names it. The desktop pill keeps the three
 * links it has always had — this list is only ever drawn under 860px, so the
 * wider set (the book, the closing card) never crowds the top bar.
 */
const DOCK = [
  { key: 'home', href: '#home', Icon: Home },
  { key: 'about', href: '#about', Icon: UserRound },
  { key: 'teaching', href: '#teaching', Icon: BookOpen },
  { key: 'projects', href: '#projects', Icon: FolderGit2 },
  { key: 'contact', href: '#cta', Icon: Mail },
];

export default function Navbar() {
  const { t, toggleLanguage } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState(t.nav.links[0].href);
  const [dockHref, setDockHref] = useState(DOCK[0].href);

  const headerRef = useRef(null);
  const revealRef = useRef(null);

  // One read of the page per frame answers every question a bar asks: has the
  // page moved far enough to fold, which link names the part being read, and
  // which mark is lit at the foot of the screen. The reading line sits a third
  // of the way down the viewport, so a section becomes current once its top has
  // crossed it — the bar names the region under the eye, not the one still half
  // above it. Sections with no item of their own (education, skills) leave the
  // item before them lit.
  useEffect(() => {
    const links = t.nav.links;
    let frame = 0;

    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > FOLD_AT);

      const line = window.scrollY + window.innerHeight * 0.32;
      const nearest = (list) =>
        list.reduce((current, { href }) => {
          const section = document.querySelector(href);
          if (!section) return current;
          return section.getBoundingClientRect().top + window.scrollY <= line ? href : current;
        }, list[0].href);

      setActiveHref(nearest(links));
      setDockHref(nearest(DOCK));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [t.nav.links]);

  // The fold closes the links and the actions to nothing, leaving the portrait
  // alone on the bar. Their width is measured instead of guessed: a guessed cap
  // leaves the first part of the fold with nothing moving, and clips the labels
  // if a font or a language turns out wider than expected.
  useEffect(() => {
    const header = headerRef.current;
    const reveal = revealRef.current;
    if (!header || !reveal) return undefined;

    const measure = () => {
      // +1px: scrollWidth rounds, and a rounded-down cap clips the last glyph.
      header.style.setProperty('--nav-reveal-w', reveal.scrollWidth + 1 + 'px');
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(reveal);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className="navbar"
        role="banner"
        data-folded={scrolled ? 'true' : 'false'}
      >
        <div className="shell navbar-inner">
          <div className="navbar-wrap">
            <a href="#home" className="navbar-avatar-link" aria-label={t.nav.avatarLabel}>
              <img
                className="navbar-avatar"
                src={avatar}
                alt=""
                aria-hidden="true"
                width="34"
                height="34"
              />
            </a>
            <div className="navbar-reveal" ref={revealRef}>
              <nav className="navbar-links" aria-label="Main">
                {t.nav.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="navbar-link"
                    aria-current={activeHref === link.href ? 'location' : undefined}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              <div className="navbar-actions">
                <button
                  type="button"
                  className="lang-btn"
                  onClick={toggleLanguage}
                  aria-label="Switch language / Ganti bahasa"
                >
                  {t.nav.langButton}
                </button>
                <a href={t.nav.cvHref} download className="navbar-cv">{t.nav.cvLabel}</a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="dock" aria-label={t.nav.menuLabel}>
        {DOCK.map((item) => {
          // Destructured in the body, not the parameter list: the lint config
          // only exempts uppercase *variables*, and a JSX-only component reads
          // as unused to no-unused-vars.
          const { key, href, Icon } = item;

          return (
            <a
              key={href}
              href={href}
              className="dock-item"
              aria-current={dockHref === href ? 'location' : undefined}
            >
              <Icon aria-hidden="true" />
              <span>{t.nav[key]}</span>
            </a>
          );
        })}

        {/* The language switch rides in the same slab: with the top bar gone on a
            phone there is nowhere else to put it, and it is a control a thumb
            reaches for as often as a link. */}
        <button
          type="button"
          className="dock-item dock-lang"
          onClick={toggleLanguage}
          aria-label="Switch language / Ganti bahasa"
        >
          <Languages aria-hidden="true" />
          <span>{t.nav.langButton}</span>
        </button>
      </nav>
    </>
  );
}
