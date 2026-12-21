import { useNavigate, useParams } from 'react-router-dom';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_PAGE_CLASS,
} from '@/components/admin/styles';
import { AdminFormSkeleton } from '@/components/skeletons';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { useNewsById, useUpdateNews } from '@/hooks/useNews';
import { usePageMeta } from '@/hooks/usePageMeta';
import NewsForm from './NewsForm';

export default function EditNews() {
  usePageMeta('Edit Berita');
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: news, isLoading: loadingNews, isError } = useNewsById(id);
  const updateNews = useUpdateNews();

  if (loadingNews) {
    return (
      <div className={ADMIN_PAGE_CLASS}>
        <AdminPageHeader title="Edit Berita" description="Edit berita yang sudah ada" />
        <AdminFormSkeleton />
      </div>
    );
  }

  if (isError || !news) {
    return (
      <div className={ADMIN_PAGE_CLASS}>
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-site-line bg-white p-6">
          <div>
            <h1 className="text-2xl leading-tight font-extrabold tracking-[-0.02em] text-site-navy">
              Berita tidak ditemukan
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-site-slate">
              Data berita tidak tersedia atau telah dihapus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/berita')}
            className={ADMIN_BTN_PRIMARY_CLASS}
          >
            Kembali ke Kelola Berita
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <LoadingOverlay isLoading={updateNews.isPending} message="Memperbarui Berita..." />
      <AdminPageHeader title="Edit Berita" description="Edit berita yang sudah ada" />
      <div className="rounded-2xl border border-site-line bg-white p-5 md:p-6">
        <NewsForm
          key={news.id}
          mode="edit"
          initialTitle={news.title}
          initialContent={news.content}
          initialImage={news.image ?? ''}
          isPending={updateNews.isPending}
          onSubmit={(formData) => {
            updateNews.mutate(
              { id: id!, formData },
              { onSuccess: () => navigate('/admin/berita') },
            );
          }}
          onCancel={() => navigate('/admin/berita')}
        />
      </div>
    </div>
  );
}
