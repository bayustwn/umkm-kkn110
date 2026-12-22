import { useState, type MouseEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Clock3,
  MapPin,
  Newspaper,
  Plus,
  Store,
} from 'lucide-react';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import {
  ADMIN_BADGE_ACTIVE_CLASS,
  ADMIN_BADGE_PENDING_CLASS,
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
  ADMIN_CARD_BASE_CLASS,
  ADMIN_PAGE_CLASS,
} from '@/components/admin/styles';
import { SectionSkeleton, StatsCardSkeleton } from '@/components/skeletons';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import { useNews } from '@/hooks/useNews';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useUmkmAdmin } from '@/hooks/useUmkm';
import { formatDate } from '@/utils/formatDate';
import { getNewsText } from '@/utils/newsContent';
import type { AdminUmkmItem, News } from '@/types';

const HEAD_CELL_CLASS =
  'border-y border-site-line bg-site-surface-soft px-3 py-2.5 text-left text-xs leading-none font-semibold text-site-slate';
const BODY_ROW_CLASS =
  'group cursor-pointer transition-colors hover:bg-site-blue-25 focus-within:bg-site-blue-25';
const ROW_CHEVRON_CLASS =
  'inline-flex h-8 w-8 items-center justify-center rounded-full text-site-muted transition-colors group-hover:bg-site-blue-50 group-hover:text-site-blue-600 [&_svg]:h-4 [&_svg]:w-4';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number;
  hint: string;
  iconClassName: string;
}

function StatCard({ icon, label, value, hint, iconClassName }: StatCardProps) {
  return (
    <div
      className={`${ADMIN_CARD_BASE_CLASS} flex flex-col bg-linear-to-t from-site-blue-25 to-white p-4 sm:p-5`}
    >
      <dt className="flex items-start justify-between gap-2">
        <span className="min-w-0 pt-0.5 text-[13px] leading-snug font-medium text-site-slate sm:text-sm">
          {label}
        </span>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${iconClassName} [&_svg]:h-4 [&_svg]:w-4`}
          aria-hidden="true"
        >
          {icon}
        </span>
      </dt>
      <dd className="mt-2.5 flex flex-1 flex-col sm:mt-3">
        <p className="text-[28px] leading-none font-bold tracking-[-0.02em] text-site-navy tabular-nums sm:text-[32px]">
          {value}
        </p>
        <p className="mt-3 hidden border-t border-site-line-soft pt-3 text-xs leading-relaxed text-site-muted sm:block">
          {hint}
        </p>
      </dd>
    </div>
  );
}

interface SummaryCardProps {
  headingId: string;
  title: string;
  subtitle: string;
  viewAllTo: string;
  viewAllLabel: string;
  children: ReactNode;
}

function SummaryCard({
  headingId,
  title,
  subtitle,
  viewAllTo,
  viewAllLabel,
  children,
}: SummaryCardProps) {
  return (
    <section className={`${ADMIN_CARD_BASE_CLASS} flex min-w-0 flex-col overflow-hidden`} aria-labelledby={headingId}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5">
        <div className="min-w-0">
          <h2 id={headingId} className="text-base leading-snug font-bold text-site-navy sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-sm leading-relaxed text-site-slate">{subtitle}</p>
        </div>
        <Link to={viewAllTo} aria-label={viewAllLabel} className={ADMIN_BTN_SECONDARY_CLASS}>
          Lihat semua
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
      {children}
    </section>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-site-blue-50 text-site-blue-400 [&_svg]:h-5 [&_svg]:w-5"
        aria-hidden="true"
      >
        {icon}
      </span>
      <p className="mt-3 text-sm font-bold text-site-navy">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-site-slate">{description}</p>
    </div>
  );
}

function RowThumbnail({
  image,
  alt,
  fallback,
}: {
  image: string | null;
  alt: string;
  fallback: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(image) && failedSrc !== image;

  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-site-placeholder">
      <span className="text-site-blue-400 [&_svg]:h-4 [&_svg]:w-4" aria-hidden="true">
        {fallback}
      </span>
      {showImage && image && (
        <ResponsiveImage
          src={image}
          alt={alt}
          widths={[80, 160]}
          sizes="40px"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailedSrc(image)}
        />
      )}
    </div>
  );
}

function useRowNavigate() {
  const navigate = useNavigate();
  return (to: string) => (event: MouseEvent<HTMLTableRowElement>) => {
    if ((event.target as HTMLElement).closest('a, button')) return;
    navigate(to);
  };
}

function NewsTable({ items }: { items: News[] }) {
  const onRowNavigate = useRowNavigate();

  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD_CELL_CLASS} pr-2 pl-5 sm:pr-3 sm:pl-6`}>
              Berita
            </th>
            <th
              scope="col"
              className={`${HEAD_CELL_CLASS} hidden w-36 lg:table-cell`}
            >
              Tanggal
            </th>
            <th
              scope="col"
              className={`${HEAD_CELL_CLASS} w-12 px-0 pr-4 pl-2 sm:pr-6 sm:pl-3`}
            >
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-site-line">
          {items.map((news) => {
            const editTo = `/admin/berita/edit/${news.id}`;
            return (
              <tr key={news.id} className={BODY_ROW_CLASS} onClick={onRowNavigate(editTo)}>
                <td className="py-3.5 pr-2 pl-5 align-middle sm:pr-3 sm:pl-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <RowThumbnail image={news.image} alt={news.title} fallback={<Newspaper />} />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={editTo}
                        className="block truncate text-sm leading-snug font-semibold text-site-navy transition-colors group-hover:text-site-blue-600"
                      >
                        {news.title}
                      </Link>
                      <p className="mt-0.5 line-clamp-1 text-[13px] leading-relaxed text-site-slate">
                        {getNewsText(news.content)}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs leading-none text-site-muted lg:hidden">
                        <CalendarDays
                          className="h-3.5 w-3.5 shrink-0 text-site-icon"
                          aria-hidden="true"
                        />
                        {news.created_at ? formatDate(news.created_at) : '-'}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="hidden w-36 px-3 py-3.5 align-middle text-sm whitespace-nowrap text-site-slate lg:table-cell">
                  {news.created_at ? formatDate(news.created_at) : '-'}
                </td>
                <td className="w-12 py-3.5 pr-4 pl-2 text-right align-middle sm:pr-6 sm:pl-3">
                  <span className={ROW_CHEVRON_CLASS} aria-hidden="true">
                    <ChevronRight />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function UmkmTable({ items }: { items: AdminUmkmItem[] }) {
  const onRowNavigate = useRowNavigate();

  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD_CELL_CLASS} pr-2 pl-5 sm:pr-3 sm:pl-6`}>
              UMKM
            </th>
            <th scope="col" className={`${HEAD_CELL_CLASS} w-24 pl-2 sm:pl-3`}>
              Status
            </th>
            <th
              scope="col"
              className={`${HEAD_CELL_CLASS} w-12 px-0 pr-4 pl-2 sm:pr-6 sm:pl-3`}
            >
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-site-line">
          {items.map((umkm) => {
            const editTo = `/admin/umkm/edit/${umkm.id}`;
            return (
              <tr key={umkm.id} className={BODY_ROW_CLASS} onClick={onRowNavigate(editTo)}>
                <td className="py-3.5 pr-2 pl-5 align-middle sm:pr-3 sm:pl-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <RowThumbnail image={umkm.image} alt={umkm.name} fallback={<Store />} />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={editTo}
                        className="block truncate text-sm leading-snug font-semibold text-site-navy transition-colors group-hover:text-site-blue-600"
                      >
                        {umkm.name}
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1 text-xs leading-relaxed text-site-slate">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-site-icon"
                          aria-hidden="true"
                        />
                        <span className="truncate">{umkm.address}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs leading-normal text-site-muted">
                        {umkm.category} · {umkm.productCount} produk
                      </p>
                    </div>
                  </div>
                </td>
                <td className="w-24 py-3.5 pr-3 pl-2 align-middle sm:pl-3">
                  <span
                    className={
                      umkm.status === 'active'
                        ? ADMIN_BADGE_ACTIVE_CLASS
                        : ADMIN_BADGE_PENDING_CLASS
                    }
                  >
                    {umkm.status === 'active' ? 'Aktif' : 'Pending'}
                  </span>
                </td>
                <td className="w-12 py-3.5 pr-4 pl-2 text-right align-middle sm:pr-6 sm:pl-3">
                  <span className={ROW_CHEVRON_CLASS} aria-hidden="true">
                    <ChevronRight />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Dashboard() {
  usePageMeta('Dashboard Admin');
  const { data: newsList, isLoading: newsLoading } = useNews();
  const { data: umkmList, isLoading: umkmLoading } = useUmkmAdmin();

  const isLoading = newsLoading || umkmLoading;
  const news = newsList ?? [];
  const umkm = umkmList ?? [];
  const totalBerita = news.length;
  const totalUmkm = umkm.length;
  const totalUmkmAktif = umkm.filter((item) => item.status === 'active').length;
  const totalUmkmPending = umkm.filter((item) => item.status === 'pending').length;
  const recentNews = news.slice(0, 3);
  const recentUmkm = umkm.slice(0, 3);

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <AdminPageHeader
        title="Dashboard"
        description="Ringkasan berita dan UMKM Kelurahan Manukan Wetan."
        actions={
          <>
            <Link to="/admin/umkm/tambah" className={ADMIN_BTN_SECONDARY_CLASS}>
              <Plus aria-hidden="true" />
              Tambah UMKM
            </Link>
            <Link to="/admin/berita/tambah" className={ADMIN_BTN_PRIMARY_CLASS}>
              <Plus aria-hidden="true" />
              Tambah Berita
            </Link>
          </>
        }
      />

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-label="Memuat ringkasan dashboard"
        >
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 xl:grid-cols-2">
            {[1, 2].map((i) => (
              <SectionSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard
              label="Total Berita"
              value={totalBerita}
              hint="Berita yang sudah dipublikasikan"
              icon={<Newspaper />}
              iconClassName="bg-site-blue-100 text-site-blue-600"
            />
            <StatCard
              label="UMKM Aktif"
              value={totalUmkmAktif}
              hint="Usaha yang tampil di direktori"
              icon={<CircleCheck />}
              iconClassName="bg-site-green-soft text-site-green"
            />
            <StatCard
              label="UMKM Pending"
              value={totalUmkmPending}
              hint="Menunggu verifikasi admin"
              icon={<Clock3 />}
              iconClassName="bg-site-warning-soft text-site-warning-ink"
            />
            <StatCard
              label="Total UMKM"
              value={totalUmkm}
              hint="Seluruh usaha yang terdaftar"
              icon={<Store />}
              iconClassName="bg-site-blue-50 text-site-blue-600"
            />
          </dl>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 xl:grid-cols-2">
            <SummaryCard
              headingId="dashboard-news-heading"
              title="Ringkasan Berita"
              subtitle={`${recentNews.length} terbaru dari ${totalBerita} berita`}
              viewAllTo="/admin/berita"
              viewAllLabel="Lihat semua berita"
            >
              {recentNews.length > 0 ? (
                <NewsTable items={recentNews} />
              ) : (
                <EmptyState
                  icon={<Newspaper />}
                  title="Belum ada berita"
                  description="Berita yang ditambahkan akan tampil di sini."
                />
              )}
            </SummaryCard>

            <SummaryCard
              headingId="dashboard-umkm-heading"
              title="Ringkasan UMKM"
              subtitle={`${recentUmkm.length} terbaru dari ${totalUmkm} UMKM`}
              viewAllTo="/admin/umkm"
              viewAllLabel="Lihat semua UMKM"
            >
              {recentUmkm.length > 0 ? (
                <UmkmTable items={recentUmkm} />
              ) : (
                <EmptyState
                  icon={<Store />}
                  title="Belum ada UMKM"
                  description="UMKM yang didaftarkan akan tampil di sini."
                />
              )}
            </SummaryCard>
          </div>
        </>
      )}
    </div>
  );
}
