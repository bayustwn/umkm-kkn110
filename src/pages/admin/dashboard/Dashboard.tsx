import { useNavigate } from 'react-router-dom';
import { CircleCheck, Clock3, Newspaper, Store } from 'lucide-react';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import {
  ADMIN_BADGE_ACTIVE_CLASS,
  ADMIN_BADGE_PENDING_CLASS,
  ADMIN_CARD_CLASS,
  ADMIN_PAGE_CLASS,
} from '@/components/admin/styles';
import { SectionSkeleton, StatsCardSkeleton } from '@/components/skeletons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { useNews } from '@/hooks/useNews';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useUmkmAdmin } from '@/hooks/useUmkm';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  iconWrapperClassName: string;
}

function StatsCard({ icon, label, value, iconWrapperClassName }: StatsCardProps) {
  return (
    <div className={ADMIN_CARD_CLASS}>
      <div className="flex items-center">
        <div className={`rounded-xl p-3 ${iconWrapperClassName}`} aria-hidden="true">
          {icon}
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-site-slate">{label}</p>
          <p className="text-2xl leading-tight font-bold text-site-navy">{value}</p>
        </div>
      </div>
    </div>
  );
}

const VIEW_ALL_CLASS =
  'cursor-pointer rounded-full px-2.5 py-1 text-sm font-semibold text-site-blue-600 transition-colors hover:bg-site-blue-50';

const THUMBNAIL_CLASS = 'h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-site-placeholder';

export default function Dashboard() {
  usePageMeta('Dashboard Admin');
  const navigate = useNavigate();
  const { data: newsList, isLoading: newsLoading } = useNews();
  const { data: umkmList, isLoading: umkmLoading } = useUmkmAdmin();

  const isLoading = newsLoading || umkmLoading;
  const totalBerita = newsList?.length ?? 0;
  const totalUmkmAktif = umkmList?.filter((u) => u.status === 'active').length ?? 0;
  const totalUmkmPending = umkmList?.filter((u) => u.status === 'pending').length ?? 0;
  const recentNews = newsList?.slice(0, 3) ?? [];
  const recentUmkm = umkmList?.slice(0, 3) ?? [];

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <AdminPageHeader title="Dashboard" description="Selamat datang di panel admin UMKM" />

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </>
        ) : (
          <>
            <StatsCard
              label="Total Berita"
              value={totalBerita}
              iconWrapperClassName="bg-site-blue-100 text-site-blue-600"
              icon={<Newspaper className="h-6 w-6" />}
            />
            <StatsCard
              label="UMKM Aktif"
              value={totalUmkmAktif}
              iconWrapperClassName="bg-site-green-soft text-site-green"
              icon={<CircleCheck className="h-6 w-6" />}
            />
            <StatsCard
              label="UMKM Pending"
              value={totalUmkmPending}
              iconWrapperClassName="bg-site-warning-soft text-site-warning-ink"
              icon={<Clock3 className="h-6 w-6" />}
            />
          </>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {isLoading ? (
          <>
            {[1, 2].map((i) => (
              <SectionSkeleton key={i} />
            ))}
          </>
        ) : (
          <>
            <section className={ADMIN_CARD_CLASS} aria-labelledby="dashboard-news-heading">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2
                  id="dashboard-news-heading"
                  className="text-xl leading-snug font-bold text-site-navy"
                >
                  Ringkasan Berita
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/admin/berita')}
                  className={VIEW_ALL_CLASS}
                >
                  Lihat Semua →
                </button>
              </div>
              {recentNews.length > 0 ? (
                <div className="space-y-4">
                  {recentNews.map((news) => (
                    <div key={news.id} className="flex items-start gap-4">
                      <div className={THUMBNAIL_CLASS}>
                        {news.image ? (
                          <ResponsiveImage
                            src={news.image}
                            alt={news.title}
                            widths={[128, 256]}
                            sizes="64px"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span
                            className="flex h-full w-full items-center justify-center text-site-blue-400"
                            aria-hidden="true"
                          >
                            <Newspaper className="h-5 w-5" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-1 text-sm font-semibold text-site-navy">
                          {news.title}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-sm text-site-slate">
                          {getNewsText(news.content)}
                        </p>
                        <p className="mt-2 text-xs text-site-muted">
                          {news.created_at ? formatDate(news.created_at) : '-'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-site-slate">Belum ada berita</p>
              )}
            </section>

            <section className={ADMIN_CARD_CLASS} aria-labelledby="dashboard-umkm-heading">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2
                  id="dashboard-umkm-heading"
                  className="text-xl leading-snug font-bold text-site-navy"
                >
                  Ringkasan UMKM
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/admin/umkm')}
                  className={VIEW_ALL_CLASS}
                >
                  Lihat Semua →
                </button>
              </div>
              {recentUmkm.length > 0 ? (
                <div className="space-y-4">
                  {recentUmkm.map((umkm) => (
                    <div key={umkm.id} className="flex items-start gap-4">
                      <div className={THUMBNAIL_CLASS}>
                        {umkm.image ? (
                          <ResponsiveImage
                            src={umkm.image}
                            alt={umkm.name}
                            widths={[128, 256]}
                            sizes="64px"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span
                            className="flex h-full w-full items-center justify-center text-site-blue-400"
                            aria-hidden="true"
                          >
                            <Store className="h-5 w-5" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-site-navy">
                            {umkm.name}
                          </h3>
                          <span
                            className={
                              umkm.status === 'active'
                                ? ADMIN_BADGE_ACTIVE_CLASS
                                : ADMIN_BADGE_PENDING_CLASS
                            }
                          >
                            {umkm.status === 'active' ? 'Aktif' : 'Pending'}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-sm text-site-slate">{umkm.address}</p>
                        <p className="mt-1 text-xs text-site-muted">{umkm.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-site-slate">Belum ada UMKM</p>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
