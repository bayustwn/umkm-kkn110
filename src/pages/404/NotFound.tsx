import { useNavigate } from 'react-router-dom';
import SiteContainer from '@/components/site/SiteContainer';
import SiteLayout from '@/components/site/SiteLayout';
import { SITE_BUTTON_PRIMARY_CLASS } from '@/components/site/styles';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function NotFound() {
  const navigate = useNavigate();
  usePageMeta('Halaman Tidak Ditemukan');

  return (
    <SiteLayout>
      <main id="main-content" tabIndex={-1} className="flex flex-1 items-center justify-center py-20 outline-none">
        <SiteContainer>
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-site-blue-500">404</h1>
            <p className="text-lg font-medium text-site-ink">Halaman tidak ditemukan</p>
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className={`${SITE_BUTTON_PRIMARY_CLASS} mt-3 h-11 px-5 text-sm`}
            >
              Kembali ke Beranda
            </button>
          </div>
        </SiteContainer>
      </main>
    </SiteLayout>
  );
}
