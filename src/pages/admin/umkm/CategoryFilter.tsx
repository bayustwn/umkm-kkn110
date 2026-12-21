import { Plus, X } from 'lucide-react';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
} from '@/components/admin/styles';
import type { Category } from '@/types';

interface CategoryFilterProps {
  categories: Category[];
  selected: string[];
  onSelectAll: () => void;
  onToggle: (name: string) => void;
  onDelete: (category: Category) => void;
  onAdd: () => void;
  mobile?: boolean;
  onApply?: () => void;
}

const CHECKBOX_CLASS = 'h-4 w-4 shrink-0 cursor-pointer accent-site-blue-500';

export default function CategoryFilter({
  categories,
  selected,
  onSelectAll,
  onToggle,
  onDelete,
  onAdd,
  mobile = false,
  onApply,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-col gap-3" role="group" aria-label="Filter kategori UMKM">
      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-site-ink">
        <input
          className={CHECKBOX_CLASS}
          type="checkbox"
          checked={selected.length === 0}
          onChange={onSelectAll}
        />
        <span>Semua</span>
      </label>

      {categories.map((cat) => (
        <div key={cat.id} className="flex flex-row items-center justify-between gap-2">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-sm font-medium text-site-ink">
            <input
              className={CHECKBOX_CLASS}
              type="checkbox"
              checked={selected.includes(cat.name)}
              onChange={() => onToggle(cat.name)}
            />
            <span className="truncate">{cat.name}</span>
          </label>
          <button
            type="button"
            onClick={() => onDelete(cat)}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-site-slate transition-colors hover:bg-site-red-soft hover:text-site-red-strong"
            title="Hapus kategori"
            aria-label={`Hapus kategori ${cat.name}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}

      {categories.length === 0 && (
        <p className="text-xs leading-relaxed text-site-muted">Belum ada kategori.</p>
      )}

      <button
        type="button"
        onClick={onAdd}
        className={`${ADMIN_BTN_SECONDARY_CLASS} mt-2 h-9 w-fit px-3 text-xs`}
      >
        <Plus aria-hidden="true" />
        Tambah
      </button>

      {mobile && (
        <button type="button" onClick={onApply} className={`${ADMIN_BTN_PRIMARY_CLASS} mt-4 w-full`}>
          Terapkan
        </button>
      )}
    </div>
  );
}
