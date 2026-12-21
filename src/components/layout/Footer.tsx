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
import SiteContainer from '@/components/site/SiteContainer';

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

const FOOT_LINK_CLASS =
  'mt-[13px] block text-sm leading-[1.5] font-medium text-site-slate transition-colors hover:text-site-blue-500';
const FOOT_CONTACT_ROW_CLASS =
  'mt-[13px] flex items-start gap-2.5 text-sm leading-[1.55] text-site-slate [&_svg]:mt-0.5 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 [&_svg]:text-site-blue-500';
const FOOT_CONTACT_TEXT_CLASS = 'min-w-0 [overflow-wrap:anywhere]';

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
    <footer
      className="mt-[74px] border-t border-site-line bg-white pt-14 pb-[26px] below-640:mt-14 below-640:pt-11 below-640:pb-6"
      data-reveal={reveal ? 'fade' : undefined}
    >
      <SiteContainer>
        <div className="grid grid-cols-[1.7fr_0.9fr_0.9fr_1.25fr] gap-11 below-1310:grid-cols-[1.5fr_0.75fr_0.8fr_1.55fr] below-960:grid-cols-2 below-960:gap-9 below-640:grid-cols-1 below-640:gap-[30px]">
          <div className="below-960:col-span-full">
            <img
              src="/icons/logo-black.svg"
              alt="UMKM Manukan Wetan"
              width={112}
              height={42}
              loading="lazy"
              decoding="async"
              className="block h-10 w-auto"
            />
            <p className="mt-4 max-w-[310px] text-sm leading-[1.7] text-site-slate">
              Mendukung pertumbuhan UMKM lokal Kelurahan Manukan Wetan, Kecamatan Tandes, Surabaya.
            </p>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-2.5">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={social.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-site-line text-site-blue-600 transition-[border-color,color,background-color,transform] duration-200 hover:border-site-blue-400 hover:text-site-blue-500 motion-safe:hover:-translate-y-0.5 motion-safe:hover:bg-site-blue-50 [&_svg]:h-4 [&_svg]:w-4"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xs font-extrabold tracking-[0.14em] text-site-navy uppercase">
              Jelajahi
            </h2>
            <Link to="/" className={FOOT_LINK_CLASS}>
              Beranda
            </Link>
            <Link to="/berita" className={FOOT_LINK_CLASS}>
              Berita
            </Link>
            <Link to="/umkm" className={FOOT_LINK_CLASS}>
              UMKM
            </Link>
          </div>

          <div>
            <h2 className="text-xs font-extrabold tracking-[0.14em] text-site-navy uppercase">
              Layanan
            </h2>
            <Link to="/register" className={FOOT_LINK_CLASS}>
              Registrasi UMKM
            </Link>
            <Link to="/admin/login" className={FOOT_LINK_CLASS}>
              Login Admin
            </Link>
            <a href="#kontak" className={FOOT_LINK_CLASS}>
              Hubungi Kami
            </a>
          </div>

          <div id="kontak">
            <h2 className="text-xs font-extrabold tracking-[0.14em] text-site-navy uppercase">
              Kontak
            </h2>
            <div className={FOOT_CONTACT_ROW_CLASS}>
              <MapPinIcon />
              <span>Kelurahan Manukan Wetan, Kec. Tandes, Surabaya</span>
            </div>
            <div className={FOOT_CONTACT_ROW_CLASS}>
              <PhoneIcon />
              {phoneDigits ? (
                <a href={`tel:${phoneDigits}`} className={`${FOOT_CONTACT_TEXT_CLASS} hover:text-site-blue-500`}>
                  {isLoading ? loadingText : phone}
                </a>
              ) : (
                <span className={FOOT_CONTACT_TEXT_CLASS}>
                  {isLoading ? loadingText : phone || '-'}
                </span>
              )}
            </div>
            <div className={FOOT_CONTACT_ROW_CLASS}>
              <MailIcon />
              {email ? (
                <a
                  href={mailHref ?? undefined}
                  className={`${FOOT_CONTACT_TEXT_CLASS} text-[13px] leading-[1.7] hover:text-site-blue-500`}
                >
                  {isLoading ? loadingText : email}
                </a>
              ) : (
                <span className={FOOT_CONTACT_TEXT_CLASS}>
                  {isLoading ? loadingText : email || '-'}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-11 flex items-center justify-between gap-4 border-t border-site-line-soft pt-[22px] text-[12.5px] font-medium text-site-muted below-640:mt-[34px] below-640:flex-col below-640:items-start below-640:gap-2">
          <span>© {new Date().getFullYear()} UMKM Manukan Wetan. Seluruh hak cipta dilindungi.</span>
          <span>Dikelola bersama KKN 110</span>
        </div>
      </SiteContainer>
    </footer>
  );
}
