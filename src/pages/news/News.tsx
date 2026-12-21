import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarIcon } from '@/components/icons';
import Eyebrow from '@/components/site/Eyebrow';
import PageHero from '@/components/site/PageHero';
import SearchToolbar from '@/components/site/SearchToolbar';
import SectionHeader from '@/components/site/SectionHeader';
import SiteContainer from '@/components/site/SiteContainer';
import SiteLayout from '@/components/site/SiteLayout';
import StateCard from '@/components/site/StateCard';
import NewsRowCard from '@/components/site/NewsRowCard';
import NewsSpotlightCard from '@/components/site/NewsSpotlightCard';
import { SITE_MARK_CLASS, STATE_ACTION_CLASS } from '@/components/site/styles';
import { useNews } from '@/hooks/useNews';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { formatDate, toLocalDateKey } from '@/utils/formatDate';
import { revealDelay } from '@/utils/reveal';
import { applyNewsQuery, parseNewsQuery, type NewsQueryState } from '@/utils/newsQuery';
import NewsFilterModal from './components/NewsFilterModal';
import NewsSkeleton from './components/NewsSkeleton';

const REVEAL_OPTIONS = { selector: '[data-reveal]' } as const;

export default function NewsPage() {
  usePageMeta(
    'Berita',
    'Informasi, kegiatan, dan kabar terbaru seputar UMKM serta warga Manukan Wetan.',
  );
  const { data: news = [], isLoading, isError, refetch } = useNews();

  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseNewsQuery(searchParams), [searchParams]);
  const { search, start: dateStart, end: dateEnd, page } = query;
  const perPage = 6;
  const filterActive = Boolean(dateStart && dateEnd);
  const [showDateModal, setShowDateModal] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const updateQuery = (patch: Partial<NewsQueryState>, options?: { replace?: boolean }) => {
    setSearchParams((prev) => applyNewsQuery(prev, patch), options);
  };

  const normalizedSearch = search.trim().toLowerCase();
  const trimmedSearch = search.trim();

  const filteredByDate =
    filterActive && dateStart && dateEnd
      ? news.filter((item) => {
          const date = toLocalDateKey(item.created_at);
          return date >= dateStart && date <= dateEnd;
        })
      : news;

  const filteredNews = normalizedSearch
    ? filteredByDate.filter((item) => item.title.toLowerCase().includes(normalizedSearch))
    : filteredByDate;

  const isFiltering = filterActive || normalizedSearch.length > 0;

  const spotlightNews = news.slice(0, 2);
  const archiveNews = news.slice(2);
  const visibleArchive = archiveNews.slice(0, page * perPage);
  const hasMore = archiveNews.length > page * perPage;

  const resetDateFilter = () => {
    updateQuery({ start: '', end: '', page: 1 });
  };

  const resetAllFilters = () => {
    updateQuery({ search: '', start: '', end: '', page: 1 });
  };

  const resultsTitle =
    filterActive && normalizedSearch
      ? 'Hasil Pencarian & Filter Tanggal'
      : filterActive
        ? 'Hasil Filter Tanggal'
        : 'Hasil Pencarian';

  let resultsDescription = `${filteredNews.length} berita ditemukan untuk “${trimmedSearch}”.`;
  if (filterActive && normalizedSearch) {
    resultsDescription = `${filteredNews.length} berita cocok dengan kata kunci “${trimmedSearch}” pada rentang ${formatDate(dateStart)} – ${formatDate(dateEnd)}.`;
  } else if (filterActive) {
    resultsDescription = `${filteredNews.length} berita dalam rentang ${formatDate(dateStart)} – ${formatDate(dateEnd)}.`;
  }

  const resetLabel =
    filterActive && normalizedSearch
      ? 'Reset Pencarian & Filter'
      : filterActive
        ? 'Reset Filter'
        : 'Hapus Pencarian';

  const revealKey = [
    isLoading,
    isError,
    isFiltering,
    filterActive,
    normalizedSearch,
    dateStart,
    dateEnd,
    page,
    news.length,
    spotlightNews[0]?.id ?? '',
  ].join('|');

  useScrollReveal(pageRef, revealKey, REVEAL_OPTIONS);

  useEffect(() => {
    if (!hasMore || isFiltering || isLoading || isError) return;

    const trigger = loadMoreRef.current;
    if (!trigger || typeof IntersectionObserver === 'undefined') return;

    const observedPage = page;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSearchParams(
          (prev) => {
            const currentPage = parseNewsQuery(prev).page;
            if (currentPage !== observedPage) return prev;
            return applyNewsQuery(prev, { page: observedPage + 1 });
          },
          { replace: true },
        );
      },
      { rootMargin: '320px 0px' },
    );

    observer.observe(trigger);
    return () => observer.disconnect();
  }, [hasMore, isError, isFiltering, isLoading, page, setSearchParams]);

  return (
    <SiteLayout pageRef={pageRef}>
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <PageHero mask={46}>
          <SiteContainer className="relative z-[2] grid grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] items-center gap-12 py-12 pb-11 below-960:grid-cols-1 below-960:gap-[26px] below-960:pt-[42px] below-960:pb-10 below-640:gap-[22px] below-640:pt-8 below-640:pb-[30px]">
            <div className="min-w-0" data-reveal>
              <Eyebrow>Informasi & Kegiatan</Eyebrow>
              <h1 className="mt-3.5 max-w-[680px] text-[48px] leading-[1.1] font-extrabold tracking-[-0.03em] text-site-navy below-1180:text-[44px] below-960:text-[42px] below-640:mt-3 below-640:text-[34px] below-420:text-[31px]">
                Kabar terbaru dari <span className={`${SITE_MARK_CLASS} whitespace-nowrap`}>Manukan Wetan</span>
              </h1>
              <p className="mt-[18px] max-w-[520px] text-[16.5px] leading-[1.72] text-site-slate below-640:mt-3.5 below-640:text-[15px]">
                Ikuti kegiatan warga, program kelurahan, dan perkembangan UMKM lokal dalam satu
                tempat.
              </p>
            </div>

            <div
              className="w-full max-w-[560px] min-w-0 justify-self-end below-960:max-w-full below-960:justify-self-stretch"
              data-reveal
              style={revealDelay(100)}
            >
              <SearchToolbar
                search={search}
                onSearchChange={(value) =>
                  updateQuery({ search: value, page: 1 }, { replace: true })
                }
                placeholder="Cari berita..."
                ariaLabel="Cari berita"
                filterLabel={filterActive ? 'Ubah Tanggal' : 'Filter Tanggal'}
                filterIcon={<CalendarIcon />}
                onOpenFilter={() => setShowDateModal(true)}
                filterButtonClassName="inline-flex px-[22px]"
              />

              {filterActive && (
                <div
                  className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-site-line-strong bg-white py-2.5 pr-3 pl-4 below-640:flex-wrap below-640:p-3 below-420:gap-1.5"
                  data-reveal
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-[13px] leading-[1.5] text-site-slate [&_strong]:font-bold [&_strong]:text-site-navy [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:shrink-0 [&_svg]:text-site-blue-500">
                    <CalendarIcon />
                    <span>
                      Filter tanggal:{' '}
                      <strong>
                        {formatDate(dateStart)} – {formatDate(dateEnd)}
                      </strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    className="shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-3 py-[7px] text-[12.5px] font-bold text-site-blue-600 transition-colors hover:bg-site-blue-100"
                    onClick={resetDateFilter}
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </div>
          </SiteContainer>
        </PageHero>

        <SiteContainer className="pt-10 pb-3 below-640:pt-7">
          {isError ? (
            <StateCard
              tone="error"
              title="Gagal memuat berita"
              description="Berita belum bisa ditampilkan saat ini. Periksa koneksi lalu coba muat ulang."
            >
              <button type="button" className={STATE_ACTION_CLASS} onClick={() => refetch()}>
                Muat Ulang
              </button>
            </StateCard>
          ) : isLoading ? (
            <NewsSkeleton />
          ) : isFiltering ? (
            <section aria-labelledby="news-results-heading">
              <SectionHeader
                eyebrow="Hasil Pencarian"
                title={resultsTitle}
                headingId="news-results-heading"
                description={resultsDescription}
              />

              {filteredNews.length === 0 ? (
                <StateCard
                  title="Berita tidak ditemukan"
                  description="Coba kata kunci lain atau ubah rentang tanggal untuk menemukan berita yang kamu cari."
                >
                  <button type="button" className={STATE_ACTION_CLASS} onClick={resetAllFilters}>
                    {resetLabel}
                  </button>
                </StateCard>
              ) : (
                <div className="grid grid-cols-2 gap-6 below-900:grid-cols-1">
                  {filteredNews.map((item, index) => (
                    <NewsRowCard
                      key={item.id}
                      news={item}
                      variant="list"
                      delayMs={(index % 4) * 70}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <section aria-labelledby="news-spotlight-heading">
                <SectionHeader
                  eyebrow="Sorotan Utama"
                  title="Berita Terkini"
                  headingId="news-spotlight-heading"
                  description="Pilihan kabar penting dan kegiatan terbaru di lingkungan Manukan Wetan."
                />

                {spotlightNews.length === 0 ? (
                  <StateCard
                    title="Belum ada berita"
                    description="Kabar dan kegiatan terbaru dari Manukan Wetan akan tampil di halaman ini."
                  />
                ) : (
                  <div
                    className={`grid gap-6 below-820:grid-cols-1 ${
                      spotlightNews.length === 1
                        ? 'grid-cols-1'
                        : 'grid-cols-2'
                    }`}
                  >
                    {spotlightNews.map((item, index) => (
                      <NewsSpotlightCard
                        key={item.id}
                        news={item}
                        variant="news"
                        badge={index === 0 ? 'Terbaru' : 'Sorotan'}
                        delayMs={index * 90}
                      />
                    ))}
                  </div>
                )}
              </section>

              {archiveNews.length > 0 && (
                <section className="mt-[54px] below-640:mt-[42px]" aria-labelledby="news-archive-heading">
                  <SectionHeader
                    eyebrow="Arsip Berita"
                    title="Berita Seputar UMKM"
                    headingId="news-archive-heading"
                    description="Kumpulan kabar, program, dan cerita UMKM dari waktu ke waktu."
                  />

                  <div className="grid grid-cols-2 gap-6 below-900:grid-cols-1">
                    {visibleArchive.map((item, index) => (
                      <NewsRowCard
                        key={item.id}
                        news={item}
                        variant="list"
                        delayMs={(index % 4) * 70}
                      />
                    ))}
                  </div>

                  {hasMore && (
                    <div
                      ref={loadMoreRef}
                      className="mt-[30px] flex min-h-12 items-center justify-center gap-2.5 text-[12.5px] font-semibold text-site-slate"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="inline-flex gap-[5px]" aria-hidden="true">
                        {[0, 1, 2].map((dot) => (
                          <span
                            key={dot}
                            className="h-1.5 w-1.5 rounded-full bg-site-blue-400 opacity-55 motion-safe:animate-site-dot-bounce"
                            style={{ animationDelay: `${dot * 0.15}s` }}
                          />
                        ))}
                      </span>
                      <span>Memuat berita lainnya...</span>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </SiteContainer>
      </main>

      {showDateModal && (
        <NewsFilterModal
          initialStart={dateStart}
          initialEnd={dateEnd}
          onClose={() => setShowDateModal(false)}
          onApply={(start, end) => {
            updateQuery({ start, end, page: 1 });
            setShowDateModal(false);
          }}
          formatDate={formatDate}
        />
      )}
    </SiteLayout>
  );
}
