import { useState } from 'react';
import FilterModal from '@/components/site/FilterModal';
import {
  MODAL_APPLY_BUTTON_CLASS,
  MODAL_CANCEL_BUTTON_CLASS,
} from '@/components/site/styles';
import type { Category } from '@/types';
import UmkmCategoryFilter from './UmkmCategoryFilter';

interface UmkmFilterModalProps {
  categories: Category[];
  counts: Record<string, number>;
  total: number;
  initialSelected: string[];
  onClose: () => void;
  onApply: (selected: string[]) => void;
}

export default function UmkmFilterModal({
  categories,
  counts,
  total,
  initialSelected,
  onClose,
  onApply,
}: UmkmFilterModalProps) {
  const [draft, setDraft] = useState<string[]>(initialSelected);

  const toggleDraft = (category: string) => {
    setDraft((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category],
    );
  };

  return (
    <FilterModal
      eyebrow="Filter UMKM"
      title="Pilih Kategori"
      titleId="uk-filter-title"
      onClose={onClose}
      closeLabel="Tutup filter kategori"
      closeAutoFocus
      width="sm"
      actions={
        <>
          <button type="button" className={MODAL_CANCEL_BUTTON_CLASS} onClick={onClose}>
            Batal
          </button>
          <button
            type="button"
            className={MODAL_APPLY_BUTTON_CLASS}
            onClick={() => onApply(draft)}
          >
            Terapkan{draft.length > 0 ? ` (${draft.length})` : ''}
          </button>
        </>
      }
    >
      <UmkmCategoryFilter
        categories={categories}
        counts={counts}
        total={total}
        selected={draft}
        onToggle={toggleDraft}
        onClearAll={() => setDraft([])}
        className="mt-0"
      />
    </FilterModal>
  );
}
