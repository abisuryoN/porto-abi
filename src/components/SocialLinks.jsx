import { FaEnvelope, FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';

const ICONS = {
  email: FaEnvelope,
  whatsapp: FaWhatsapp,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
  github: FaGithub,
};

/**
 * Icon-only links for the places a visitor can reach Abi.
 * Items come from the translations so both languages stay in sync.
 */
export default function SocialLinks({ items = [], className = '' }) {
  return (
    <ul className={`social-row ${className}`.trim()}>
      {items.map((item) => {
        const Icon = ICONS[item.icon] || FaEnvelope;
        const isExternal = item.href.startsWith('http');

        return (
          <li key={item.label}>
            <a
              className="social-link"
              href={item.href}
              aria-label={item.label}
              title={item.label}
              {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              <Icon aria-hidden="true" focusable="false" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
