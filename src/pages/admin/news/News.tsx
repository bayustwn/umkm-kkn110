import { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarIcon, Plus } from 'lucide-react';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminSearchField from '@/components/admin/AdminSearchField';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
  ADMIN_ICON_BTN_CLASS,
  ADMIN_PAGE_CLASS,
} from '@/components/admin/styles';
import { NewsGridSkeleton } from '@/components/skeletons';
import ConfirmModal from '@/components/ui/ConfirmModal';
import DateFilterModal from '@/components/ui/DateFilterModal';
import { useDeleteNews, useNews } from '@/hooks/useNews';
import { usePageMeta } from '@/hooks/usePageMeta';
import useNavigation from '@/hooks/useNavigation';
import { formatDate, toLocalDateKey } from '@/utils/formatDate';
import { applyNewsQuery, parseNewsQuery, type NewsQueryState } from '@/utils/newsQuery';
import type { News } from '@/types';
import AdminNewsCard from './AdminNewsCard';

const PER_PAGE = 6;

export default function AdminNewsPage() {
  usePageMeta('Kelola Berita');
  const { goToNewsDetail } = useNavigation();
  const navigate = useNavigate();
  const { data: news = [], isLoading } = useNews();
  const deleteNews = useDeleteNews();

  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseNewsQuery(searchParams), [searchParams]);
  const { search, start: dateStart, end: dateEnd, page } = query;
  const filterActive = Boolean(dateStart && dateEnd);

  const [showDateModal, setShowDateModal] = useState(false);
  const [dateDraft, setDateDraft] = useState({ start: '', end: '' });
  const [newsToDelete, setNewsToDelete] = useState<News | null>(null);
  const dateStartRef = useRef<HTMLInputElement>(null);
  const dateEndRef = useRef<HTMLInputElement>(null);

  const updateQuery = (patch: Partial<NewsQueryState>, options?: { replace?: boolean }) => {
    setSearchParams((prev) => applyNewsQuery(prev, patch), options);
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredByDate = filterActive
    ? news.filter((item) => {
        const date = toLocalDateKey(item.created_at);
        return date >= dateStart && date <= dateEnd;
      })
    : news;

  const filteredNews = normalizedSearch
    ? filteredByDate.filter((item) => item.title.toLowerCase().includes(normalizedSearch))
    : filteredByDate;

  const isFiltering = filterActive || normalizedSearch.length > 0;
  const currentItems = isFiltering ? filteredNews : news.slice(0, page * PER_PAGE);

  const openDateModal = () => {
    setDateDraft({ start: dateStart, end: dateEnd });
    setShowDateModal(true);
  };

  const handleDelete = () => {
    if (!newsToDelete) return;
    deleteNews.mutate(newsToDelete.id, {
      onSettled: () => setNewsToDelete(null),
    });
  };

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <AdminPageHeader
        title="Kelola Berita"
        actions={
          <>
            <AdminSearchField
              value={search}
              onChange={(value) => updateQuery({ search: value, page: 1 }, { replace: true })}
              placeholder="Cari berita..."
              ariaLabel="Cari berita"
            />
            <button
              type="button"
              onClick={openDateModal}
              className={`${ADMIN_BTN_PRIMARY_CLASS} hidden md:inline-flex`}
            >
              <CalendarIcon />
              Filter Tanggal
            </button>
            <button
              type="button"
              onClick={openDateModal}
              className={`${ADMIN_ICON_BTN_CLASS} md:hidden`}
              aria-label="Filter tanggal"
            >
              <CalendarIcon />
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/berita/tambah')}
              className={ADMIN_ICON_BTN_CLASS}
              aria-label="Tambah berita"
              title="Tambah berita"
            >
              <Plus />
            </button>
          </>
        }
      />

      <div className="mt-6">
        {filterActive && (
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-site-slate">
              {formatDate(dateStart)} - {formatDate(dateEnd)}
            </span>
            <button
              type="button"
              className={`${ADMIN_BTN_PRIMARY_CLASS} h-9 px-4 text-xs`}
              onClick={() => updateQuery({ start: '', end: '', page: 1 })}
            >
              Reset Filter
            </button>
          </div>
        )}

        {isLoading ? (
          <NewsGridSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {currentItems.length === 0 ? (
              <p className="col-span-full rounded-2xl border border-dashed border-site-line-strong bg-white px-4 py-10 text-center text-sm text-site-slate">
                Berita tidak ditemukan
              </p>
            ) : (
              currentItems.map((item) => (
                <AdminNewsCard
                  key={item.id}
                  item={item}
                  onDelete={setNewsToDelete}
                  onEdit={(id) => navigate(`/admin/berita/edit/${id}`)}
                  onView={goToNewsDetail}
                />
              ))
            )}
          </div>
        )}
      </div>

      {!isFiltering && news.length > page * PER_PAGE && (
        <div className="mt-8 flex w-full justify-center">
          <button
            type="button"
            className={ADMIN_BTN_SECONDARY_CLASS}
            onClick={() => updateQuery({ page: page + 1 })}
          >
            Lihat Lebih Banyak
          </button>
        </div>
      )}

      <DateFilterModal
        isOpen={showDateModal}
        onClose={() => setShowDateModal(false)}
        dateStart={dateDraft.start}
        dateEnd={dateDraft.end}
        onDateStartChange={(value) =>
          setDateDraft((prev) => ({ ...prev, start: value }))
        }
        onDateEndChange={(value) => setDateDraft((prev) => ({ ...prev, end: value }))}
        onApply={() => {
          updateQuery({ start: dateDraft.start, end: dateDraft.end, page: 1 });
          setShowDateModal(false);
        }}
        dateStartRef={dateStartRef}
        dateEndRef={dateEndRef}
        formatDate={formatDate}
      />

      <ConfirmModal
        isOpen={!!newsToDelete}
        onClose={() => setNewsToDelete(null)}
        onConfirm={handleDelete}
        title="Konfirmasi Hapus Berita"
        message={
          <p>
            Apakah Anda yakin ingin menghapus berita{' '}
            <span className="font-semibold">&quot;{newsToDelete?.title}&quot;</span>?
          </p>
        }
        confirmText="Hapus"
        isLoading={deleteNews.isPending}
        variant="danger"
      />
    </div>
  );
}
