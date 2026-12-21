import { useId, useRef } from 'react';
import Modal from '@/components/admin/Modal';
import { ADMIN_BTN_PRIMARY_CLASS, ADMIN_BTN_SECONDARY_CLASS } from '@/components/admin/styles';
import { CalendarIcon } from '@/components/icons';

interface DateFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateStart: string;
  dateEnd: string;
  onDateStartChange: (value: string) => void;
  onDateEndChange: (value: string) => void;
  onApply: () => void;
  dateStartRef: React.RefObject<HTMLInputElement | null>;
  dateEndRef: React.RefObject<HTMLInputElement | null>;
  formatDate: (date: string) => string;
}

const DATE_TRIGGER_CLASS =
  'flex w-full cursor-pointer items-center gap-2 rounded-xl border border-site-line-strong bg-site-surface-soft px-4 py-2.5 text-left text-sm font-semibold text-site-navy transition-[border-color,background-color,box-shadow] duration-200 hover:border-site-line-hover focus:border-site-blue-500 focus:bg-white focus:ring-4 focus:ring-site-blue-500/15';

function openDatePicker(input: HTMLInputElement | null) {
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

export default function DateFilterModal({
  isOpen,
  onClose,
  dateStart,
  dateEnd,
  onDateStartChange,
  onDateEndChange,
  onApply,
  dateStartRef,
  dateEndRef,
  formatDate,
}: DateFilterModalProps) {
  const titleId = useId();
  const startTriggerRef = useRef<HTMLButtonElement>(null);
  const invalidRange = Boolean(dateStart && dateEnd && dateStart > dateEnd);
  const canApply = Boolean(dateStart && dateEnd && !invalidRange);

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Pilih Rentang Tanggal"
      titleId={titleId}
      size="sm"
      initialFocusRef={startTriggerRef}
    >
      <div className="mb-6 flex flex-col gap-4">
        <div>
          <label
            htmlFor="admin-date-start-trigger"
            className="mb-2 block text-sm font-semibold text-site-ink"
          >
            Tanggal Awal
          </label>
          <button
            ref={startTriggerRef}
            id="admin-date-start-trigger"
            type="button"
            className={DATE_TRIGGER_CLASS}
            onClick={() => openDatePicker(dateStartRef.current)}
          >
            <CalendarIcon className="h-4 w-4 shrink-0 text-site-blue-500" />
            <span className={dateStart ? 'text-site-navy' : 'font-medium text-site-muted'}>
              {dateStart ? formatDate(dateStart) : 'Pilih tanggal awal'}
            </span>
          </button>
          <input
            type="date"
            ref={dateStartRef}
            aria-label="Tanggal awal"
            className="pointer-events-none absolute h-0 w-0 opacity-0"
            value={dateStart}
            max={dateEnd || undefined}
            onChange={(e) => onDateStartChange(e.target.value)}
          />
        </div>
        <div>
          <label
            htmlFor="admin-date-end-trigger"
            className="mb-2 block text-sm font-semibold text-site-ink"
          >
            Tanggal Akhir
          </label>
          <button
            id="admin-date-end-trigger"
            type="button"
            className={DATE_TRIGGER_CLASS}
            onClick={() => openDatePicker(dateEndRef.current)}
          >
            <CalendarIcon className="h-4 w-4 shrink-0 text-site-blue-500" />
            <span className={dateEnd ? 'text-site-navy' : 'font-medium text-site-muted'}>
              {dateEnd ? formatDate(dateEnd) : 'Pilih tanggal akhir'}
            </span>
          </button>
          <input
            type="date"
            ref={dateEndRef}
            aria-label="Tanggal akhir"
            className="pointer-events-none absolute h-0 w-0 opacity-0"
            value={dateEnd}
            min={dateStart || undefined}
            onChange={(e) => onDateEndChange(e.target.value)}
          />
        </div>
        {invalidRange && (
          <p className="text-sm leading-relaxed font-semibold text-site-red-strong" role="alert">
            Tanggal akhir tidak boleh lebih awal dari tanggal awal.
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" className={ADMIN_BTN_SECONDARY_CLASS} onClick={onClose}>
          Batal
        </button>
        <button
          type="button"
          className={ADMIN_BTN_PRIMARY_CLASS}
          onClick={onApply}
          disabled={!canApply}
        >
          Terapkan
        </button>
      </div>
    </Modal>
  );
}
