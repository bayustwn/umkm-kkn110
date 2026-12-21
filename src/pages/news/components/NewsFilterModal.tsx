import { useRef, useState, type RefObject } from 'react';
import { CalendarIcon } from '@/components/icons';
import FilterModal from '@/components/site/FilterModal';
import {
  MODAL_APPLY_BUTTON_CLASS,
  MODAL_CANCEL_BUTTON_CLASS,
} from '@/components/site/styles';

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

const DATE_FIELD_CLASS =
  'flex h-[50px] w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-site-line bg-site-blue-50 px-4 text-left text-sm transition-[border-color,background-color] duration-200 hover:border-site-line-hover hover:bg-white [&_svg]:h-[17px] [&_svg]:w-[17px] [&_svg]:shrink-0 [&_svg]:text-site-blue-500 [&>span]:min-w-0 [&>span]:truncate';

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
  const startTriggerRef = useRef<HTMLButtonElement>(null);

  const invalidRange = Boolean(start && end && start > end);
  const canApply = Boolean(start && end && !invalidRange);

  return (
    <FilterModal
      eyebrow="Filter Berita"
      title="Pilih Rentang Tanggal"
      titleId="news-filter-title"
      onClose={onClose}
      closeLabel="Tutup filter tanggal"
      initialFocusRef={startTriggerRef}
      actions={
        <>
          <button type="button" className={MODAL_CANCEL_BUTTON_CLASS} onClick={onClose}>
            Batal
          </button>
          <button
            type="button"
            className={MODAL_APPLY_BUTTON_CLASS}
            onClick={() => onApply(start, end)}
            disabled={!canApply}
          >
            Terapkan
          </button>
        </>
      }
    >
      <div className="mt-1.5 flex flex-col gap-4">
        <div className="relative flex flex-col gap-2">
          <label
            className="text-[12.5px] leading-[1.4] font-bold text-site-navy"
            htmlFor="news-start-trigger"
          >
            Tanggal Awal
          </label>
          <button
            ref={startTriggerRef}
            id="news-start-trigger"
            type="button"
            className={`${DATE_FIELD_CLASS} ${start ? 'font-semibold text-site-navy' : 'font-medium text-site-muted'}`}
            onClick={() => openDatePicker(startRef)}
          >
            <CalendarIcon />
            <span>{start ? formatDate(start) : 'Pilih tanggal awal'}</span>
          </button>
          <input
            ref={startRef}
            className="pointer-events-none absolute bottom-0 left-0 h-px w-px border-0 p-0 opacity-0"
            type="date"
            aria-label="Tanggal awal"
            tabIndex={-1}
            value={start}
            max={end || undefined}
            onChange={(event) => setStart(event.target.value)}
          />
        </div>

        <div className="relative flex flex-col gap-2">
          <label
            className="text-[12.5px] leading-[1.4] font-bold text-site-navy"
            htmlFor="news-end-trigger"
          >
            Tanggal Akhir
          </label>
          <button
            id="news-end-trigger"
            type="button"
            className={`${DATE_FIELD_CLASS} ${end ? 'font-semibold text-site-navy' : 'font-medium text-site-muted'}`}
            onClick={() => openDatePicker(endRef)}
          >
            <CalendarIcon />
            <span>{end ? formatDate(end) : 'Pilih tanggal akhir'}</span>
          </button>
          <input
            ref={endRef}
            className="pointer-events-none absolute bottom-0 left-0 h-px w-px border-0 p-0 opacity-0"
            type="date"
            aria-label="Tanggal akhir"
            tabIndex={-1}
            value={end}
            min={start || undefined}
            onChange={(event) => setEnd(event.target.value)}
          />
        </div>

        {invalidRange ? (
          <p className="m-0 text-[12.5px] leading-[1.5] font-semibold text-site-red-strong" role="alert">
            Tanggal akhir tidak boleh lebih awal dari tanggal awal.
          </p>
        ) : (
          <p className="m-0 text-[12.5px] leading-[1.5] text-site-muted">
            Pilih tanggal awal dan akhir untuk menyaring berita.
          </p>
        )}
      </div>
    </FilterModal>
  );
}
