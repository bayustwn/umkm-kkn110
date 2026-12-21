import { CheckIcon } from '@/components/icons';
import type { Category } from '@/types';

interface UmkmCategoryFilterProps {
  categories: Category[];
  counts: Record<string, number>;
  total: number;
  selected: string[];
  onToggle: (category: string) => void;
  onClearAll: () => void;
  className?: string;
}

export default function UmkmCategoryFilter({
  categories,
  counts,
  total,
  selected,
  onToggle,
  onClearAll,
  className = 'mt-4',
}: UmkmCategoryFilterProps) {
  const allActive = selected.length === 0;

  return (
    <div className={className}>
      <button
        type="button"
        className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[14px] border border-transparent px-3 py-2.5 text-left text-[13.5px] leading-[1.4] font-bold transition-[background-color,border-color,color] duration-200 hover:border-site-line-strong ${
          allActive
            ? 'bg-site-blue-100 text-site-blue-700'
            : 'bg-site-blue-50 text-site-slate hover:bg-white hover:text-site-navy'
        }`}
        onClick={onClearAll}
      >
        <span>Semua Kategori</span>
        <span
          className={`ml-auto min-w-[26px] shrink-0 rounded-full px-2 py-[3px] text-center text-[11px] leading-[1.3] font-extrabold ${
            allActive ? 'bg-white text-site-blue-600' : 'bg-site-blue-50 text-site-slate'
          }`}
        >
          {total}
        </span>
      </button>

      {categories.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-0.5 border-t border-site-line-soft pt-3">
          {categories.map((category) => {
            const active = selected.includes(category.name);
            return (
              <li key={category.id}>
                <label
                  className={`relative flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] leading-[1.4] transition-colors duration-[180ms] hover:bg-site-blue-50 ${
                    active
                      ? 'font-bold text-site-blue-600'
                      : 'font-semibold text-site-slate hover:text-site-navy'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="peer pointer-events-none absolute h-px w-px opacity-0"
                    checked={active}
                    onChange={() => onToggle(category.name)}
                  />
                  <span
                    className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-[1.5px] text-white transition-[border-color,background-color] duration-[180ms] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-site-blue-500 ${
                      active
                        ? 'border-site-blue-500 bg-site-blue-500'
                        : 'border-site-line-strong bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    <CheckIcon
                      className={`h-3 w-3 transition-[opacity,transform] duration-[180ms] ${
                        active ? 'scale-100 opacity-100' : 'scale-[0.6] opacity-0'
                      }`}
                    />
                  </span>
                  <span className="min-w-0 flex-1">{category.name}</span>
                  <span
                    className={`ml-auto min-w-[26px] shrink-0 rounded-full px-2 py-[3px] text-center text-[11px] leading-[1.3] font-extrabold ${
                      active ? 'bg-white text-site-blue-600' : 'bg-site-blue-50 text-site-slate'
                    }`}
                  >
                    {counts[category.name] ?? 0}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl bg-site-blue-50 p-3 text-[13px] leading-[1.55] text-site-slate">
          Kategori belum tersedia.
        </p>
      )}
    </div>
  );
}
