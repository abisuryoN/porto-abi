import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const { t, toggleLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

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

  return (
    <>
      <header className="navbar" role="banner">
        <div className="shell navbar-inner">
          <div className="navbar-wrap">
            <a href="#top" className="navbar-wordmark">{t.nav.wordmark}</a>
            <nav className="navbar-links" aria-label="Main">
              {t.nav.links.map((link) => (
                <a key={link.href} href={link.href} className="navbar-link">{link.label}</a>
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
              <a key={link.href} href={link.href} onClick={closeMenu}>{link.label}</a>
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
