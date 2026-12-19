import { useRef, useState } from 'react';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { useCategories, useUmkm } from '@/hooks/useUmkm';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { FilterIcon, StoreIcon } from '@/components/icons';
import UmkmCard from './components/UmkmCard';
import UmkmFilterModal from './components/UmkmFilterModal';
import UmkmSectionHeader from './components/UmkmSectionHeader';
import UmkmSkeleton, { UmkmSidebarSkeleton } from './components/UmkmSkeleton';
import UmkmState from './components/UmkmState';
import UmkmToolbar from './components/UmkmToolbar';
import UmkmCategoryFilter from './components/UmkmCategoryFilter';
import { umkmRevealDelay } from './utils';
import './umkm.css';

const REVEAL_OPTIONS = { selector: '[data-uk-reveal]' } as const;

export default function UmkmPage() {
  const {
    data: umkm = [],
    isLoading: umkmLoading,
    isError: umkmError,
    refetch,
  } = useUmkm();
  const {
    data: categories = [],
    isLoading: catLoading,
    isError: catError,
    refetch: refetchCategories,
  } = useCategories();

  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  const normalizedSearch = search.trim().toLowerCase();
  const trimmedSearch = search.trim();
  const isFiltering = selectedCategories.length > 0 || normalizedSearch.length > 0;

  const categoryCounts: Record<string, number> = {};
  for (const item of umkm) {
    categoryCounts[item.category] = (categoryCounts[item.category] ?? 0) + 1;
  }

  const filteredUmkm = umkm.filter((item) => {
    const matchCategory =
      selectedCategories.length === 0 || selectedCategories.includes(item.category);
    const matchSearch =
      !normalizedSearch ||
      item.name.toLowerCase().includes(normalizedSearch) ||
      item.description.toLowerCase().includes(normalizedSearch) ||
      item.category.toLowerCase().includes(normalizedSearch);
    return matchCategory && matchSearch;
  });

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category],
    );
  };

  const resetSearch = () => setSearch('');
  const resetCategories = () => setSelectedCategories([]);
  const resetAllFilters = () => {
    resetSearch();
    resetCategories();
  };

  const handleRetry = () => {
    refetch();
    if (catError) refetchCategories();
  };

  const resultsTitle =
    selectedCategories.length > 0 && normalizedSearch
      ? 'Hasil Pencarian & Filter Kategori'
      : selectedCategories.length > 0
        ? 'Hasil Filter Kategori'
        : 'Hasil Pencarian';

  const resultsEyebrow =
    selectedCategories.length > 0 && normalizedSearch
      ? 'Hasil Pencarian & Filter'
      : selectedCategories.length > 0
        ? 'Hasil Filter Kategori'
        : 'Hasil Pencarian';

  let resultsDescription = `${filteredUmkm.length} UMKM ditemukan untuk “${trimmedSearch}”.`;
  if (selectedCategories.length > 0 && normalizedSearch) {
    resultsDescription = `${filteredUmkm.length} UMKM cocok dengan kata kunci “${trimmedSearch}” pada kategori ${selectedCategories.join(', ')}.`;
  } else if (selectedCategories.length > 0) {
    resultsDescription = `${filteredUmkm.length} UMKM dalam kategori ${selectedCategories.join(', ')}.`;
  }

  const resetLabel =
    selectedCategories.length > 0 && normalizedSearch
      ? 'Reset Pencarian & Filter'
      : selectedCategories.length > 0
        ? 'Reset Filter'
        : 'Hapus Pencarian';

  const revealKey = [
    umkmLoading,
    catLoading,
    umkmError,
    normalizedSearch,
    selectedCategories.join(','),
    filteredUmkm.map((item) => item.id).join(','),
  ].join('|');

  useScrollReveal(pageRef, revealKey, REVEAL_OPTIONS);

  return (
    <div className="site-page umkm-page uk-anim-ready" ref={pageRef}>
      <Navbar />
      <main className="uk-main">
        <section className="uk-hero">
          <div className="site-container uk-hero-inner">
            <div className="uk-hero-copy" data-uk-reveal>
              <span className="uk-eyebrow">Direktori Usaha Lokal</span>
              <h1>
                Jelajahi <span className="uk-mark">UMKM</span> Manukan Wetan
              </h1>
              <p className="uk-hero-lead">
                Temukan produk dan layanan dari pelaku usaha warga Manukan Wetan. Cari berdasarkan
                nama usaha atau saring sesuai kategori yang kamu butuhkan.
              </p>
            </div>

            <div className="uk-hero-tools" data-uk-reveal style={umkmRevealDelay(100)}>
              <UmkmToolbar
                search={search}
                onSearchChange={setSearch}
                activeFilterCount={selectedCategories.length}
                onOpenFilter={() => setShowFilterModal(true)}
              />

              {selectedCategories.length > 0 && (
                <div className="uk-active-filter" data-uk-reveal>
                  <span className="uk-active-filter-info">
                    <FilterIcon />
                    <span>
                      Kategori: <strong>{selectedCategories.join(', ')}</strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    className="uk-active-filter-reset"
                    onClick={resetCategories}
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="site-container uk-content">
          <div className="uk-layout">
            <aside className="uk-sidebar" aria-label="Filter kategori UMKM">
              {catLoading ? (
                <UmkmSidebarSkeleton />
              ) : (
                <div className="uk-filter-card" data-uk-reveal>
                  <span className="uk-eyebrow">Kategori</span>
                  <h2 className="uk-filter-title">Saring UMKM</h2>
                  {catError ? (
                    <div className="uk-cat-empty">
                      <p>Daftar kategori belum bisa dimuat.</p>
                      <button
                        type="button"
                        className="uk-cat-retry"
                        onClick={() => refetchCategories()}
                      >
                        Coba Lagi
                      </button>
                    </div>
                  ) : (
                    <UmkmCategoryFilter
                      categories={categories}
                      counts={categoryCounts}
                      total={umkm.length}
                      selected={selectedCategories}
                      onToggle={toggleCategory}
                      onClearAll={resetCategories}
                    />
                  )}
                </div>
              )}
            </aside>

            <section className="uk-results" aria-labelledby="uk-results-heading">
              {umkmError ? (
                <UmkmState
                  tone="error"
                  title="Gagal memuat data UMKM"
                  description="Data UMKM belum bisa ditampilkan saat ini. Periksa koneksi lalu coba muat ulang."
                >
                  <button type="button" className="uk-state-btn" onClick={handleRetry}>
                    Muat Ulang
                  </button>
                </UmkmState>
              ) : umkmLoading ? (
                <UmkmSkeleton />
              ) : (
                <>
                  <UmkmSectionHeader
                    eyebrow={isFiltering ? resultsEyebrow : 'Daftar UMKM'}
                    title={isFiltering ? resultsTitle : 'UMKM Manukan Wetan'}
                    headingId="uk-results-heading"
                    description={
                      isFiltering
                        ? resultsDescription
                        : `${umkm.length} usaha terdaftar di Kelurahan Manukan Wetan.`
                    }
                  />

                  {filteredUmkm.length === 0 ? (
                    isFiltering ? (
                      <UmkmState
                        title="UMKM tidak ditemukan"
                        description="Coba kata kunci lain atau ubah pilihan kategori untuk menemukan UMKM yang kamu cari."
                      >
                        <button type="button" className="uk-state-btn" onClick={resetAllFilters}>
                          {resetLabel}
                        </button>
                      </UmkmState>
                    ) : (
                      <UmkmState
                        icon={<StoreIcon />}
                        title="Belum ada UMKM"
                        description="UMKM warga Manukan Wetan yang sudah terdaftar akan tampil di halaman ini."
                      />
                    )
                  ) : (
                    <div className="uk-grid">
                      {filteredUmkm.map((item, index) => (
                        <UmkmCard key={item.id} umkm={item} delayMs={(index % 3) * 70} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />

      {showFilterModal && (
        <UmkmFilterModal
          categories={categories}
          counts={categoryCounts}
          total={umkm.length}
          initialSelected={selectedCategories}
          onClose={() => setShowFilterModal(false)}
          onApply={(selected) => {
            setSelectedCategories(selected);
            setShowFilterModal(false);
          }}
        />
      )}
    </div>
  );
}
