import { CheckIcon } from '@/components/icons';
import type { Category } from '@/types';

interface UmkmCategoryFilterProps {
  categories: Category[];
  counts: Record<string, number>;
  total: number;
  selected: string[];
  onToggle: (category: string) => void;
  onClearAll: () => void;
}

export default function UmkmCategoryFilter({
  categories,
  counts,
  total,
  selected,
  onToggle,
  onClearAll,
}: UmkmCategoryFilterProps) {
  return (
    <div className="uk-cat-filter">
      <button
        type="button"
        className={`uk-cat-all${selected.length === 0 ? ' is-active' : ''}`}
        onClick={onClearAll}
      >
        <span>Semua Kategori</span>
        <span className="uk-cat-count">{total}</span>
      </button>

      {categories.length > 0 ? (
        <ul className="uk-cat-list">
          {categories.map((category) => {
            const active = selected.includes(category.name);
            return (
              <li key={category.id}>
                <label className={`uk-cat-option${active ? ' is-active' : ''}`}>
                  <input
                    type="checkbox"
                    className="uk-cat-input"
                    checked={active}
                    onChange={() => onToggle(category.name)}
                  />
                  <span className="uk-cat-box" aria-hidden="true">
                    <CheckIcon />
                  </span>
                  <span className="uk-cat-name">{category.name}</span>
                  <span className="uk-cat-count">{counts[category.name] ?? 0}</span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="uk-cat-empty">Kategori belum tersedia.</p>
      )}
    </div>
  );
}
