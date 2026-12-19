import { useEffect, useRef, useState, type RefObject } from 'react';
import { CalendarIcon, CloseIcon } from '@/components/icons';

interface NewsFilterModalProps {
  initialStart: string;
  initialEnd: string;
  onClose: () => void;
  onApply: (start: string, end: string) => void;
  formatDate: (value: string) => string;
}

function openDatePicker(ref: RefObject<HTMLInputElement | null>) {
  const input = ref.current;
  if (!input) return;

  try {
    if (typeof input.showPicker === 'function') {
      input.showPicker();
    } else {
      input.focus();
      input.click();
    }
  } catch {
    input.focus();
    input.click();
  }
}

export default function NewsFilterModal({
  initialStart,
  initialEnd,
  onClose,
  onApply,
  formatDate,
}: NewsFilterModalProps) {
  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);

  const invalidRange = Boolean(start && end && start > end);
  const canApply = Boolean(start && end && !invalidRange);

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

  return (
    <div
      className="news-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="news-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-filter-title"
      >
        <div className="news-modal-head">
          <div>
            <span className="news-eyebrow">Filter Berita</span>
            <h2 id="news-filter-title">Pilih Rentang Tanggal</h2>
          </div>
          <button
            type="button"
            className="news-modal-close"
            onClick={onClose}
            aria-label="Tutup filter tanggal"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="news-modal-form">
          <div className="news-field">
            <label className="news-field-label" htmlFor="news-start-trigger">
              Tanggal Awal
            </label>
            <button
              id="news-start-trigger"
              type="button"
              className={`news-date-field${start ? '' : ' is-placeholder'}`}
              onClick={() => openDatePicker(startRef)}
              autoFocus
            >
              <CalendarIcon />
              <span>{start ? formatDate(start) : 'Pilih tanggal awal'}</span>
            </button>
            <input
              ref={startRef}
              className="news-date-native"
              type="date"
              aria-label="Tanggal awal"
              tabIndex={-1}
              value={start}
              max={end || undefined}
              onChange={(event) => setStart(event.target.value)}
            />
          </div>

          <div className="news-field">
            <label className="news-field-label" htmlFor="news-end-trigger">
              Tanggal Akhir
            </label>
            <button
              id="news-end-trigger"
              type="button"
              className={`news-date-field${end ? '' : ' is-placeholder'}`}
              onClick={() => openDatePicker(endRef)}
            >
              <CalendarIcon />
              <span>{end ? formatDate(end) : 'Pilih tanggal akhir'}</span>
            </button>
            <input
              ref={endRef}
              className="news-date-native"
              type="date"
              aria-label="Tanggal akhir"
              tabIndex={-1}
              value={end}
              min={start || undefined}
              onChange={(event) => setEnd(event.target.value)}
            />
          </div>

          {invalidRange ? (
            <p className="news-modal-error" role="alert">
              Tanggal akhir tidak boleh lebih awal dari tanggal awal.
            </p>
          ) : (
            <p className="news-modal-hint">
              Pilih tanggal awal dan akhir untuk menyaring berita.
            </p>
          )}
        </div>

        <div className="news-modal-actions">
          <button
            type="button"
            className="news-modal-btn news-modal-btn-cancel"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="button"
            className="news-modal-btn news-modal-btn-apply"
            onClick={() => onApply(start, end)}
            disabled={!canApply}
          >
            Terapkan
          </button>
        </div>
      </div>
    </div>
  );
}
