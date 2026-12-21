import type { ReactNode } from 'react';
import { CloseIcon, SearchIcon } from '@/components/icons';

interface SearchToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  filterLabel: string;
  filterIcon: ReactNode;
  onOpenFilter: () => void;
  badgeCount?: number;
  badgeLabel?: string;
  filterButtonClassName?: string;
}

const FILTER_BUTTON_BASE_CLASS =
  'h-[50px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-site-blue-500 text-sm leading-none font-bold whitespace-nowrap text-white transition-[filter,transform] duration-200 hover:brightness-[0.92] [&_svg]:h-[17px] [&_svg]:w-[17px] [&_svg]:shrink-0 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 below-640:h-[46px] below-640:w-full below-640:rounded-[14px]';

export default function SearchToolbar({
  search,
  onSearchChange,
  placeholder,
  ariaLabel,
  filterLabel,
  filterIcon,
  onOpenFilter,
  badgeCount = 0,
  badgeLabel,
  filterButtonClassName = 'inline-flex px-[22px]',
}: SearchToolbarProps) {
  return (
    <form
      className="flex items-center gap-3 rounded-3xl border border-site-line bg-white p-3 px-3.5 below-640:flex-col below-640:items-stretch below-640:gap-2.5 below-640:rounded-[22px] below-640:p-3"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="flex h-[50px] min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-transparent bg-site-blue-50 pr-2 pl-4 text-site-blue-500 transition-[border-color,background-color] duration-200 focus-within:border-site-blue-400 focus-within:bg-white below-640:h-12 below-640:w-full below-640:flex-none below-640:rounded-[15px]">
        <SearchIcon className="h-[19px] w-[19px] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent p-0 text-[14.5px] font-medium text-site-navy outline-none placeholder:text-site-muted below-640:text-[15px]"
        />
        {search.length > 0 && (
          <button
            type="button"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-site-blue-100 text-site-blue-600 transition-[background-color,color,transform] duration-200 hover:bg-site-blue-500 hover:text-white motion-safe:hover:scale-[1.06]"
            onClick={() => onSearchChange('')}
            aria-label="Hapus pencarian"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        className={`${FILTER_BUTTON_BASE_CLASS} ${filterButtonClassName}`}
        onClick={onOpenFilter}
        aria-haspopup="dialog"
      >
        {filterIcon}
        <span>{filterLabel}</span>
        {badgeCount > 0 && (
          <span
            className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/22 px-1.5 text-[11px] leading-none font-extrabold text-white"
            aria-label={badgeLabel ?? `${badgeCount} filter dipilih`}
          >
            {badgeCount}
          </span>
        )}
      </button>
    </form>
  );
}
