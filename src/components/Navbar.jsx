import { useEffect, useRef, useState } from 'react';
import { BookOpen, FolderGit2, Home, Languages, Mail, UserRound } from 'lucide-react';
import { pathFor } from '../data/projectsData';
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

export default function Navbar({ slug }) {
  const { t, en, toggleLanguage } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(slug ? '#projects' : '#home');
  const [expanded, setExpanded] = useState(false);
  const moreRef = useRef(null);
  const prefix = slug ? pathFor(en) : '';
  const secondary = [
    ['#experience', en ? 'Experience' : 'Pengalaman'],
    ['#skills', t.nav.skills],
    ['#certifications', t.nav.certifications],
    ['#teaching', t.nav.teaching],
    ['#education', t.nav.education],
    ['#cta', t.nav.contact],
  ];
  const section = ['#experience', '#skills', '#certifications', '#education'].includes(active) ? '#about' : active;
  const primary = ['#teaching', '#cta'].includes(section) ? '#about' : section;
  const headerRef = useRef(null);
  const revealRef = useRef(null);

  // The display order of the links and the order of the sections can differ.
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section[id]')];
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > FOLD_AT);
      if (slug) return;
      const current = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * 0.32).at(-1);
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(bottom ? '#cta' : '#' + (current?.id ?? 'home'));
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
  }, [slug]);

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
  }, [en]);

  return (
    <>
      <header
        ref={headerRef}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
        }}
        onKeyDown={event => {
          if (event.key === 'Escape' && expanded) {
            setExpanded(false);
            moreRef.current.focus();
          }
        }}
        className="navbar"
        role="banner"
        data-folded={scrolled ? 'true' : 'false'}
      >
        <div className="shell navbar-inner">
          <div className="navbar-wrap">
            <button type="button" className="navbar-avatar-link" ref={moreRef}
              aria-expanded={expanded} aria-controls="more-links"
              aria-label={en ? 'More sections' : 'Bagian lainnya'}
              onClick={() => setExpanded(!expanded)}>
              <img
                className="navbar-avatar"
                src="/images/avatar.webp"
                alt=""
                aria-hidden="true"
                width="34"
                height="34"
              />
            </button>
            <nav id="more-links" hidden={!expanded} aria-label={en ? 'More sections' : 'Bagian lainnya'}>
              {secondary.map(([href, label]) => (
                <a key={href} href={prefix + href} onClick={() => setExpanded(false)}
                   aria-current={active === href ? 'location' : undefined}>{label}</a>
              ))}
            </nav>
            <div className="navbar-reveal" ref={revealRef}>
              <nav className="navbar-links" aria-label={en ? 'Main' : 'Utama'}>
                {t.nav.links.map((link) => (
                  <a
                    key={link.href}
                    href={prefix + link.href}
                    onClick={() => setExpanded(false)}
                    className="navbar-link"
                    aria-current={primary === link.href ? 'location' : undefined}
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
                  aria-label={en ? 'EN · Switch to Indonesian' : 'ID · Beralih ke bahasa Inggris'}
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
              href={prefix + href}
              className="dock-item"
              aria-current={section === href ? 'location' : undefined}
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
          aria-label={en ? 'EN · Switch to Indonesian' : 'ID · Beralih ke bahasa Inggris'}
        >
          <Languages aria-hidden="true" />
          <span>{t.nav.langButton}</span>
        </button>
      </nav>
    </>
  );
}
