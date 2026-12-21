import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterIcon, StoreIcon } from '@/components/icons';
import Eyebrow from '@/components/site/Eyebrow';
import PageHero from '@/components/site/PageHero';
import SearchToolbar from '@/components/site/SearchToolbar';
import SectionHeader from '@/components/site/SectionHeader';
import SiteContainer from '@/components/site/SiteContainer';
import SiteLayout from '@/components/site/SiteLayout';
import StateCard from '@/components/site/StateCard';
import UmkmCard from '@/components/site/UmkmCard';
import { SITE_MARK_CLASS, STATE_ACTION_CLASS } from '@/components/site/styles';
import { useCategories, useUmkm } from '@/hooks/useUmkm';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { revealDelay } from '@/utils/reveal';
import { applyUmkmQuery, parseUmkmQuery, type UmkmQueryState } from '@/utils/umkmQuery';
import UmkmCategoryFilter from './components/UmkmCategoryFilter';
import UmkmFilterModal from './components/UmkmFilterModal';
import UmkmSkeleton, { UmkmSidebarSkeleton } from './components/UmkmSkeleton';

export default function UmkmPage() {
  usePageMeta(
    'Direktori UMKM',
    'Cari dan temukan produk serta layanan UMKM lokal di Kelurahan Manukan Wetan, Surabaya.',
  );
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

  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseUmkmQuery(searchParams), [searchParams]);
  const { search, categories: selectedCategories } = query;
  const [showFilterModal, setShowFilterModal] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  const updateQuery = (patch: Partial<UmkmQueryState>, options?: { replace?: boolean }) => {
    setSearchParams((prev) => applyUmkmQuery(prev, patch), options);
  };

  // Buang kategori dari URL yang sudah tidak ada di daftar kategori API.
  useEffect(() => {
    if (categories.length === 0) return;
    const validCategories = selectedCategories.filter((name) =>
      categories.some((category) => category.name === name),
    );
    if (validCategories.length !== selectedCategories.length) {
      setSearchParams((prev) => applyUmkmQuery(prev, { categories: validCategories }), {
        replace: true,
      });
    }
  }, [categories, selectedCategories, setSearchParams]);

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
    const nextCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((item) => item !== category)
      : [...selectedCategories, category];
    updateQuery({ categories: nextCategories });
  };

  const resetCategories = () => updateQuery({ categories: [] });
  const resetAllFilters = () => updateQuery({ search: '', categories: [] });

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

  useScrollReveal(pageRef, revealKey);

  return (
    <SiteLayout pageRef={pageRef}>
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <PageHero mask={46}>
          <SiteContainer className="relative z-[2] grid grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] items-center gap-12 pt-12 pb-11 below-960:grid-cols-1 below-960:gap-[26px] below-960:pt-[42px] below-960:pb-10 below-640:gap-[22px] below-640:pt-8 below-640:pb-[30px]">
            <div className="min-w-0" data-reveal>
              <Eyebrow>Direktori Usaha Lokal</Eyebrow>
              <h1 className="mt-3.5 max-w-[680px] text-[48px] leading-[1.1] font-extrabold tracking-[-0.03em] text-site-navy below-1180:text-[44px] below-960:text-[42px] below-640:mt-3 below-640:text-[34px] below-420:text-[31px]">
                Jelajahi <span className={`${SITE_MARK_CLASS} whitespace-nowrap`}>UMKM</span>{' '}
                Manukan Wetan
              </h1>
              <p className="mt-[18px] max-w-[520px] text-[16.5px] leading-[1.72] text-site-slate below-640:mt-3.5 below-640:text-[15px]">
                Temukan produk dan layanan dari pelaku usaha warga Manukan Wetan. Cari berdasarkan
                nama usaha atau saring sesuai kategori yang kamu butuhkan.
              </p>
            </div>

            <div
              className="w-full max-w-[560px] min-w-0 justify-self-end below-960:max-w-full below-960:justify-self-stretch"
              data-reveal
              style={revealDelay(100)}
            >
              <SearchToolbar
                search={search}
                onSearchChange={(value) => updateQuery({ search: value }, { replace: true })}
                placeholder="Cari UMKM..."
                ariaLabel="Cari UMKM"
                filterLabel="Filter Kategori"
                filterIcon={<FilterIcon />}
                onOpenFilter={() => setShowFilterModal(true)}
                badgeCount={selectedCategories.length}
                badgeLabel={`${selectedCategories.length} kategori dipilih`}
                filterButtonClassName="hidden px-[18px] below-900:inline-flex"
              />

              {selectedCategories.length > 0 && (
                <div
                  className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-site-line-strong bg-white py-2.5 pr-3 pl-4 below-640:flex-wrap below-640:px-3 below-420:gap-1.5"
                  data-reveal
                >
                  <span className="inline-flex min-w-0 items-start gap-2 text-[13px] leading-[1.5] text-site-slate [&_strong]:font-bold [&_strong]:text-site-navy [&_svg]:mt-[3px] [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:shrink-0 [&_svg]:text-site-blue-500">
                    <FilterIcon />
                    <span>
                      Kategori: <strong>{selectedCategories.join(', ')}</strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    className="shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-3 py-[7px] text-[12.5px] font-bold text-site-blue-600 transition-colors hover:bg-site-blue-100"
                    onClick={resetCategories}
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </div>
          </SiteContainer>
        </PageHero>

        <SiteContainer className="pt-10 pb-3 below-640:pt-7">
          <div className="grid grid-cols-[252px_minmax(0,1fr)] items-start gap-8 below-900:grid-cols-1">
            <aside
              className="min-w-0 below-900:hidden above-901:sticky above-901:top-6"
              aria-label="Filter kategori UMKM"
            >
              {catLoading ? (
                <UmkmSidebarSkeleton />
              ) : (
                <div
                  className="rounded-3xl border border-site-line bg-white px-5 py-[22px]"
                  data-reveal
                >
                  <Eyebrow>Kategori</Eyebrow>
                  <h2 className="mt-2 text-[19px] leading-[1.3] font-extrabold tracking-[-0.015em] text-site-navy">
                    Saring UMKM
                  </h2>
                  {catError ? (
                    <div className="mt-4 rounded-xl bg-site-blue-50 p-3 text-[13px] leading-[1.55] text-site-slate">
                      <p>Daftar kategori belum bisa dimuat.</p>
                      <button
                        type="button"
                        className="mt-2 cursor-pointer rounded-full border border-site-line-strong bg-white px-3.5 py-[7px] text-[12.5px] font-bold text-site-blue-600 transition-[background-color,border-color] duration-200 hover:border-site-line-hover"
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

            <section className="min-w-0" aria-labelledby="uk-results-heading">
              {umkmError ? (
                <StateCard
                  tone="error"
                  title="Gagal memuat data UMKM"
                  description="Data UMKM belum bisa ditampilkan saat ini. Periksa koneksi lalu coba muat ulang."
                >
                  <button type="button" className={STATE_ACTION_CLASS} onClick={handleRetry}>
                    Muat Ulang
                  </button>
                </StateCard>
              ) : umkmLoading ? (
                <UmkmSkeleton />
              ) : (
                <>
                  <SectionHeader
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
                      <StateCard
                        title="UMKM tidak ditemukan"
                        description="Coba kata kunci lain atau ubah pilihan kategori untuk menemukan UMKM yang kamu cari."
                      >
                        <button
                          type="button"
                          className={STATE_ACTION_CLASS}
                          onClick={resetAllFilters}
                        >
                          {resetLabel}
                        </button>
                      </StateCard>
                    ) : (
                      <StateCard
                        icon={<StoreIcon />}
                        title="Belum ada UMKM"
                        description="UMKM warga Manukan Wetan yang sudah terdaftar akan tampil di halaman ini."
                      />
                    )
                  ) : (
                    <div className="grid grid-cols-3 gap-[22px] below-1120:grid-cols-2 below-640:gap-[18px] below-560:grid-cols-1">
                      {filteredUmkm.map((item, index) => (
                        <UmkmCard
                          key={item.id}
                          umkm={item}
                          variant="directory"
                          delayMs={(index % 3) * 70}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </SiteContainer>
      </main>

      {showFilterModal && (
        <UmkmFilterModal
          categories={categories}
          counts={categoryCounts}
          total={umkm.length}
          initialSelected={selectedCategories}
          onClose={() => setShowFilterModal(false)}
          onApply={(selected) => {
            updateQuery({ categories: selected });
            setShowFilterModal(false);
          }}
        />
      )}
    </SiteLayout>
  );
}
