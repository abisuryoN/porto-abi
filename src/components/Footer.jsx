import { Mail, MapPin, Phone } from 'lucide-react';
import SocialLinks from './SocialLinks';
import { useLanguage } from '../context/LanguageContext';

const ADDRESS_ICONS = {
  mail: Mail,
  phone: Phone,
  pin: MapPin,
};

export default function Footer({ hideStamp = false }) {
  const { t } = useLanguage();
  const { footer } = t;

  return (
    <footer id="footer" className="footer-section">
      <div className="shell">
        <div className="footer-panel reveal">
          <div className="footer-signoff">
            <h2>{footer.signOff}</h2>
            <p className="footer-identity">{footer.identity}</p>
            <p className="footer-message">{footer.message}</p>
            <SocialLinks items={footer.socials} className="footer-social" />
          </div>

          <div className="footer-contact">
            {!hideStamp && <div className="footer-stamp-frame" aria-hidden="true">
              <img
                src="/images/teaching/papan.webp"
                alt={footer.stampAlt}
                className="footer-stamp"
                loading="lazy"
              />
            </div>}
            <div className="footer-address">
              {footer.address.map((item) => {
                const Icon = ADDRESS_ICONS[item.icon] || Mail;

                return (
                  <a key={item.label} href={item.href}>
                    <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <p className="footer-copyright">{footer.copyright}</p>
      </div>
    </footer>
  );
}
