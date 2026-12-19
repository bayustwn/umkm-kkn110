import { useEffect, useState } from 'react';
import { CloseIcon } from '@/components/icons';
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

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const toggleDraft = (category: string) => {
    setDraft((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category],
    );
  };

  return (
    <div
      className="uk-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="uk-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="uk-filter-title"
      >
        <div className="uk-modal-head">
          <div>
            <span className="uk-eyebrow">Filter UMKM</span>
            <h2 id="uk-filter-title">Pilih Kategori</h2>
          </div>
          <button
            type="button"
            className="uk-modal-close"
            onClick={onClose}
            aria-label="Tutup filter kategori"
            autoFocus
          >
            <CloseIcon />
          </button>
        </div>

        <div className="uk-modal-body">
          <UmkmCategoryFilter
            categories={categories}
            counts={counts}
            total={total}
            selected={draft}
            onToggle={toggleDraft}
            onClearAll={() => setDraft([])}
          />
        </div>

        <div className="uk-modal-actions">
          <button
            type="button"
            className="uk-modal-btn uk-modal-btn-cancel"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="button"
            className="uk-modal-btn uk-modal-btn-apply"
            onClick={() => onApply(draft)}
          >
            Terapkan{draft.length > 0 ? ` (${draft.length})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
