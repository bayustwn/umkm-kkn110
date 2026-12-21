import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useUserInfo } from '@/hooks/useAuth';
import { buildWhatsAppUrl, normalizePhoneNumber } from '@/utils/phone';
import {
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from '@/components/icons';
import './site-layout.css';

function normalizeInstagramHandle(value: string): string {
  return value
    .trim()
    .replace(/^@/, '')
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/\/+$/, '');
}

interface SocialLink {
  href: string;
  label: string;
  icon: ReactNode;
}

const SOCIAL_ICONS = {
  instagram: <InstagramIcon />,
  whatsapp: <WhatsAppIcon />,
  email: <MailIcon />,
} as const;

interface FooterProps {
  reveal?: boolean;
}

export default function Footer({ reveal = false }: FooterProps) {
  const { data: userInfo, isLoading } = useUserInfo();

  const phone = userInfo?.telp?.trim() ?? '';
  const email = userInfo?.email?.trim() ?? '';
  const instagram = userInfo?.instagram ? normalizeInstagramHandle(userInfo.instagram) : '';
  const phoneDigits = phone.replace(/[^\d+]/g, '');
  const waNumber = normalizePhoneNumber(phone);
  const waHref = waNumber ? buildWhatsAppUrl(waNumber) : null;
  const mailHref = email ? `mailto:${email}` : null;
  const instagramHref = instagram
    ? `https://instagram.com/${encodeURIComponent(instagram)}`
    : null;

  const socials: SocialLink[] = [];
  if (instagramHref) {
    socials.push({ href: instagramHref, label: 'Instagram', icon: SOCIAL_ICONS.instagram });
  }
  if (waHref) {
    socials.push({ href: waHref, label: 'WhatsApp', icon: SOCIAL_ICONS.whatsapp });
  }
  if (mailHref) {
    socials.push({ href: mailHref, label: 'Email', icon: SOCIAL_ICONS.email });
  }

  const loadingText = 'Memuat...';

  return (
    <footer className="site-footer" data-hp-reveal={reveal ? '' : undefined}>
      <div className="site-container">
        <div className="site-foot-grid">
          <div className="site-foot-brand">
            <img src="/icons/logo-black.svg" alt="UMKM Manukan Wetan" />
            <p>
              Mendukung pertumbuhan UMKM lokal Kelurahan Manukan Wetan, Kecamatan Tandes, Surabaya.
            </p>
            {socials.length > 0 && (
              <div className="site-socials">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={social.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="site-foot-col">
            <h5>Jelajahi</h5>
            <Link to="/">Beranda</Link>
            <Link to="/berita">Berita</Link>
            <Link to="/umkm">UMKM</Link>
          </div>

          <div className="site-foot-col">
            <h5>Layanan</h5>
            <Link to="/register">Registrasi UMKM</Link>
            <Link to="/admin/login">Login Admin</Link>
            <a href="#kontak">Hubungi Kami</a>
          </div>

          <div className="site-foot-col site-foot-contact" id="kontak">
            <h5>Kontak</h5>
            <div className="site-foot-contact-row">
              <MapPinIcon />
              <span>Kelurahan Manukan Wetan, Kec. Tandes, Surabaya</span>
            </div>
            <div className="site-foot-contact-row">
              <PhoneIcon />
              {phoneDigits ? (
                <a href={`tel:${phoneDigits}`}>{isLoading ? loadingText : phone}</a>
              ) : (
                <span>{isLoading ? loadingText : phone || '-'}</span>
              )}
            </div>
            <div className="site-foot-contact-row">
              <MailIcon />
              {email ? (
                <a href={mailHref ?? undefined}>{isLoading ? loadingText : email}</a>
              ) : (
                <span>{isLoading ? loadingText : email || '-'}</span>
              )}
            </div>
          </div>
        </div>

        <div className="site-foot-bottom">
          <span>© {new Date().getFullYear()} UMKM Manukan Wetan. Seluruh hak cipta dilindungi.</span>
          <span>Dikelola bersama KKN 110</span>
        </div>
      </div>
    </footer>
  );
}
