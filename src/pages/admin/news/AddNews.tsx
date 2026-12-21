import { useNavigate } from 'react-router-dom';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { ADMIN_PAGE_CLASS } from '@/components/admin/styles';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { useCreateNews } from '@/hooks/useNews';
import { usePageMeta } from '@/hooks/usePageMeta';
import NewsForm from './NewsForm';

export default function AddNews() {
  usePageMeta('Tambah Berita');
  const navigate = useNavigate();
  const createNews = useCreateNews();

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <LoadingOverlay isLoading={createNews.isPending} message="Menambahkan Berita..." />
      <AdminPageHeader
        title="Tambah Berita"
        description="Tambahkan berita baru untuk ditampilkan di halaman berita"
      />
      <div className="rounded-2xl border border-site-line bg-white p-5 md:p-6">
        <NewsForm
          mode="create"
          isPending={createNews.isPending}
          onSubmit={(formData) => {
            createNews.mutate(formData, { onSuccess: () => navigate('/admin/berita') });
          }}
          onCancel={() => navigate('/admin/berita')}
        />
      </div>
    </div>
  );
}
