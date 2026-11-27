import { useLanguage } from '../context/LanguageContext';

export default function CTA() {
  const { t } = useLanguage();
  const { cta } = t;

  return (
    <section id="cta" className="cta-section">
      <div className="shell cta-layout">
        <p className="cta-side">{cta.sideNote}</p>

        <div className="cta-card">
          <h2>{cta.title}</h2>
          <div className="cta-card-lines">
            {cta.lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          <a className="cta-card-btn" href="mailto:suryonegoro2006@gmail.com">{cta.button}</a>
        </div>
      </div>
    </section>
  );
}
