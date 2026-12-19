import { CloseIcon, FilterIcon, SearchIcon } from '@/components/icons';

interface UmkmToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  activeFilterCount: number;
  onOpenFilter: () => void;
}

export default function UmkmToolbar({
  search,
  onSearchChange,
  activeFilterCount,
  onOpenFilter,
}: UmkmToolbarProps) {
  return (
    <form
      className="uk-toolbar"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="uk-search">
        <SearchIcon />
        <input
          type="text"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari UMKM..."
          aria-label="Cari UMKM"
          autoComplete="off"
        />
        {search.length > 0 && (
          <button
            type="button"
            className="uk-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Hapus pencarian"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      <button
        type="button"
        className={`uk-filter-btn${activeFilterCount > 0 ? ' is-active' : ''}`}
        onClick={onOpenFilter}
        aria-haspopup="dialog"
      >
        <FilterIcon />
        <span>Filter Kategori</span>
        {activeFilterCount > 0 && (
          <span className="uk-filter-badge" aria-label={`${activeFilterCount} kategori dipilih`}>
            {activeFilterCount}
          </span>
        )}
      </button>
    </form>
  );
}
