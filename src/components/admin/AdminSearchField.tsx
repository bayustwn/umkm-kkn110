import { SearchIcon, CloseIcon } from '@/components/icons';

interface AdminSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  className?: string;
}

export default function AdminSearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className = '',
}: AdminSearchFieldProps) {
  return (
    <div
      className={`flex h-10 w-full min-w-0 items-center gap-2 rounded-full border border-site-line-strong bg-white px-3.5 text-site-slate transition-[border-color,box-shadow] duration-200 focus-within:border-site-blue-500 focus-within:ring-4 focus-within:ring-site-blue-500/15 md:w-56 lg:w-64 ${className}`}
      role="search"
    >
      <SearchIcon className="h-4 w-4 shrink-0 text-site-blue-500" />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoComplete="off"
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-site-navy outline-none placeholder:text-site-muted-light"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Hapus pencarian"
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-site-blue-50 text-site-slate transition-colors hover:bg-site-blue-100 hover:text-site-blue-600"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
