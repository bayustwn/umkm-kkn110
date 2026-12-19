import { CalendarIcon, CloseIcon, SearchIcon } from '@/components/icons';

interface NewsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filterActive: boolean;
  onOpenFilter: () => void;
}

export default function NewsToolbar({
  search,
  onSearchChange,
  filterActive,
  onOpenFilter,
}: NewsToolbarProps) {
  return (
    <form
      className="news-toolbar"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="news-search">
        <SearchIcon />
        <input
          type="text"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari berita..."
          aria-label="Cari berita"
          autoComplete="off"
        />
        {search.length > 0 && (
          <button
            type="button"
            className="news-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Hapus pencarian"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      <button
        type="button"
        className={`news-filter-btn${filterActive ? ' is-active' : ''}`}
        onClick={onOpenFilter}
        aria-haspopup="dialog"
      >
        <CalendarIcon />
        <span>{filterActive ? 'Ubah Tanggal' : 'Filter Tanggal'}</span>
      </button>
    </form>
  );
}
