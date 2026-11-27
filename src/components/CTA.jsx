import { Mail } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { useLanguage } from '../context/LanguageContext';

/**
 * The closing act: the identity and the opening line on the band, and the two
 * ways to actually reach Abi on the card. Both are real links — the email opens
 * a draft with the subject already set, WhatsApp opens the chat in a new tab.
 */
export default function CTA() {
  const { t } = useLanguage();
  const { cta } = t;

  return (
    <section id="cta" className="cta-section">
      <div className="shell cta-layout">
        <div className="cta-intro">
          <h2 className="cta-title">{cta.title}</h2>
          <p className="cta-side">{cta.intro}</p>
        </div>

        <div className="cta-card">
          <p className="cta-ask">{cta.ask}</p>

          <div className="cta-actions">
            <a className="cta-btn cta-btn-email" href={cta.emailHref}>
              <Mail size={16} strokeWidth={2.2} aria-hidden="true" />
              {cta.email}
            </a>
            <a
              className="cta-btn cta-btn-wa"
              href={cta.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp aria-hidden="true" />
              {cta.whatsapp}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
