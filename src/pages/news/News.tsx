import { useEffect, useRef, useState } from 'react';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { CalendarIcon } from '@/components/icons';
import { useNews } from '@/hooks/useNews';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { formatDate, toLocalDateKey } from '@/utils/formatDate';
import NewsFilterModal from './components/NewsFilterModal';
import NewsListCard from './components/NewsListCard';
import NewsSectionHeader from './components/NewsSectionHeader';
import NewsSkeleton from './components/NewsSkeleton';
import NewsSpotlightCard from './components/NewsSpotlightCard';
import NewsState from './components/NewsState';
import NewsToolbar from './components/NewsToolbar';
import { newsRevealDelay } from './utils';
import './news.css';

const REVEAL_OPTIONS = { selector: '[data-news-reveal]' } as const;

export default function NewsPage() {
  const { data: news = [], isLoading, isError, refetch } = useNews();

  const [page, setPage] = useState(1);
  const perPage = 6;
  const [search, setSearch] = useState('');
  const [showDateModal, setShowDateModal] = useState(false);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [filterActive, setFilterActive] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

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
    setFilterActive(false);
    setDateStart('');
    setDateEnd('');
    setPage(1);
  };

  const resetAllFilters = () => {
    setSearch('');
    resetDateFilter();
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
        setPage((current) => (current === observedPage ? current + 1 : current));
      },
      { rootMargin: '320px 0px' },
    );

    observer.observe(trigger);
    return () => observer.disconnect();
  }, [hasMore, isError, isFiltering, isLoading, page]);

  return (
    <div className="site-page news-page news-anim-ready" ref={pageRef}>
      <Navbar />
      <main className="news-main">
        <section className="news-hero">
          <div className="site-container news-hero-inner">
            <div className="news-hero-copy" data-news-reveal>
              <span className="news-eyebrow">Informasi & Kegiatan</span>
              <h1>
                Kabar terbaru dari <span className="news-mark">Manukan Wetan</span>
              </h1>
              <p className="news-hero-lead">
                Ikuti kegiatan warga, program kelurahan, dan perkembangan UMKM lokal dalam satu
                tempat.
              </p>
            </div>

            <div className="news-hero-tools" data-news-reveal style={newsRevealDelay(100)}>
              <NewsToolbar
                search={search}
                onSearchChange={setSearch}
                filterActive={filterActive}
                onOpenFilter={() => setShowDateModal(true)}
              />

              {filterActive && (
                <div className="news-active-filter" data-news-reveal>
                  <span className="news-active-filter-info">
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
                    className="news-active-filter-reset"
                    onClick={resetDateFilter}
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="site-container news-content">
          {isError ? (
            <NewsState
              tone="error"
              title="Gagal memuat berita"
              description="Berita belum bisa ditampilkan saat ini. Periksa koneksi lalu coba muat ulang."
            >
              <button type="button" className="news-state-btn" onClick={() => refetch()}>
                Muat Ulang
              </button>
            </NewsState>
          ) : isLoading ? (
            <NewsSkeleton />
          ) : isFiltering ? (
            <section className="news-section" aria-labelledby="news-results-heading">
              <NewsSectionHeader
                eyebrow="Hasil Pencarian"
                title={resultsTitle}
                headingId="news-results-heading"
                description={resultsDescription}
              />

              {filteredNews.length === 0 ? (
                <NewsState
                  title="Berita tidak ditemukan"
                  description="Coba kata kunci lain atau ubah rentang tanggal untuk menemukan berita yang kamu cari."
                >
                  <button type="button" className="news-state-btn" onClick={resetAllFilters}>
                    {resetLabel}
                  </button>
                </NewsState>
              ) : (
                <div className="news-list-grid">
                  {filteredNews.map((item, index) => (
                    <NewsListCard key={item.id} news={item} delayMs={(index % 4) * 70} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <section
                className="news-section news-spotlight-section"
                aria-labelledby="news-spotlight-heading"
              >
                <NewsSectionHeader
                  eyebrow="Sorotan Utama"
                  title="Berita Terkini"
                  headingId="news-spotlight-heading"
                  description="Pilihan kabar penting dan kegiatan terbaru di lingkungan Manukan Wetan."
                />

                {spotlightNews.length === 0 ? (
                  <NewsState
                    title="Belum ada berita"
                    description="Kabar dan kegiatan terbaru dari Manukan Wetan akan tampil di halaman ini."
                  />
                ) : (
                  <div
                    className={`news-spotlight-grid${spotlightNews.length === 1 ? ' single' : ''}`}
                  >
                    {spotlightNews.map((item, index) => (
                      <NewsSpotlightCard
                        key={item.id}
                        news={item}
                        badge={index === 0 ? 'Terbaru' : 'Sorotan'}
                        delayMs={index * 90}
                      />
                    ))}
                  </div>
                )}
              </section>

              {archiveNews.length > 0 && (
                <section
                  className="news-section news-archive"
                  aria-labelledby="news-archive-heading"
                >
                  <NewsSectionHeader
                    eyebrow="Arsip Berita"
                    title="Berita Seputar UMKM"
                    headingId="news-archive-heading"
                    description="Kumpulan kabar, program, dan cerita UMKM dari waktu ke waktu."
                  />

                  <div className="news-list-grid">
                    {visibleArchive.map((item, index) => (
                      <NewsListCard key={item.id} news={item} delayMs={(index % 4) * 70} />
                    ))}
                  </div>

                  {hasMore && (
                    <div
                      ref={loadMoreRef}
                      className="news-scroll-more"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="news-scroll-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span>Memuat berita lainnya...</span>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />

      {showDateModal && (
        <NewsFilterModal
          initialStart={dateStart}
          initialEnd={dateEnd}
          onClose={() => setShowDateModal(false)}
          onApply={(start, end) => {
            setDateStart(start);
            setDateEnd(end);
            setFilterActive(true);
            setPage(1);
            setShowDateModal(false);
          }}
          formatDate={formatDate}
        />
      )}
    </div>
  );
}
