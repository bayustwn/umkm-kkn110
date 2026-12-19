import { useUserInfo } from '@/hooks/useAuth';

interface FooterContactItem {
  key: string;
  icon: string;
  alt: string;
  value: string | null | undefined;
  href: string | null;
  iconClass: string;
  external?: boolean;
}

function normalizeInstagramHandle(value: string): string {
  return value
    .trim()
    .replace(/^@/, '')
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/\/+$/, '');
}

export default function Footer() {
  const { data: userInfo, isLoading } = useUserInfo();

  const phoneDigits = (userInfo?.telp ?? '').replace(/[^\d+]/g, '');
  const instagramHandle = userInfo?.instagram ? normalizeInstagramHandle(userInfo.instagram) : '';

  const contacts: FooterContactItem[] = [
    {
      key: 'phone',
      icon: '/icons/phone.svg',
      alt: 'phone',
      value: userInfo?.telp,
      href: phoneDigits ? `tel:${phoneDigits}` : null,
      iconClass: 'w-7 md:w-8',
    },
    {
      key: 'email',
      icon: '/icons/email.svg',
      alt: 'email',
      value: userInfo?.email,
      href: userInfo?.email ? `mailto:${userInfo.email}` : null,
      iconClass: 'w-6',
    },
    {
      key: 'instagram',
      icon: '/icons/instagram.svg',
      alt: 'instagram',
      value: userInfo?.instagram,
      href: instagramHandle
        ? `https://instagram.com/${encodeURIComponent(instagramHandle)}`
        : null,
      iconClass: 'w-7 md:w-8',
      external: true,
    },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-3 md:gap-5 mt-30 w-full justify-center items-center">
      {contacts.map((item) => {
        const content = (
          <>
            <img src={item.icon} alt={item.alt} className={item.iconClass} />
            <p className="font-medium text-sm md:text-base">
              {isLoading ? 'Loading...' : item.value || '-'}
            </p>
          </>
        );

        if (!item.href) {
          return (
            <div key={item.key} className="flex flex-row items-center gap-2">
              {content}
            </div>
          );
        }

        return (
          <a
            key={item.key}
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
            className="flex cursor-pointer flex-row hover:scale-105 transition-all items-center gap-2"
          >
            {content}
          </a>
        );
      })}
    </div>
  );
}
