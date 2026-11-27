import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import avatar from '../assets/avatar.webp';
import { useLanguage } from '../context/LanguageContext';

// Past this much scroll the bar folds down to the portrait. It opens again on
// hover, or when anything inside it takes focus.
const FOLD_AT = 48;

export default function Navbar() {
  const { t, toggleLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState(t.nav.links[0].href);

  const headerRef = useRef(null);
  const revealRef = useRef(null);

  // One read of the page per frame answers both questions the bar asks: has the
  // page moved far enough to fold, and which link names the part being read.
  // The reading line sits a third of the way down the viewport, so a section
  // becomes current once its top has crossed it — the bar names the region
  // under the eye, not the one still half above it. Sections with no link of
  // their own (education, skills, teaching) leave the link before them lit.
  useEffect(() => {
    const links = t.nav.links;
    let frame = 0;

    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > FOLD_AT);

      const line = window.scrollY + window.innerHeight * 0.32;
      let current = links[0].href;
      links.forEach(({ href }) => {
        const section = document.querySelector(href);
        if (!section) return;
        if (section.getBoundingClientRect().top + window.scrollY <= line) current = href;
      });
      setActiveHref(current);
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

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const folded = scrolled && !menuOpen;

  return (
    <>
      <header
        ref={headerRef}
        className="navbar"
        role="banner"
        data-folded={folded ? 'true' : 'false'}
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
                <button
                  type="button"
                  className="btn btn-accent mobile-menu-toggle"
                  onClick={() => setMenuOpen(true)}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-menu"
                >
                  <Menu size={18} strokeWidth={2.5} />
                  <span>{t.nav.menuLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menuLabel}
      >
        <div className="mobile-menu-inner">
          <button type="button" className="btn btn-accent" onClick={closeMenu}>
            <X size={18} strokeWidth={2.5} />
            <span>{t.nav.closeLabel}</span>
          </button>
          <nav className="mobile-menu-nav">
            {t.nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                aria-current={activeHref === link.href ? 'location' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mobile-actions">
            <a href={t.nav.cvHref} download onClick={closeMenu}>{t.nav.cvLabel}</a>
            <button type="button" className="lang-btn" onClick={toggleLanguage}>
              {t.nav.langButton}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
