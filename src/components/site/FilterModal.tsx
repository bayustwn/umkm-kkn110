import { useRef, type ReactNode, type RefObject } from 'react';
import { CloseIcon } from '@/components/icons';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import Eyebrow from './Eyebrow';

interface FilterModalProps {
  eyebrow: string;
  title: string;
  titleId: string;
  onClose: () => void;
  children: ReactNode;
  actions: ReactNode;
  width?: 'sm' | 'md';
  closeAutoFocus?: boolean;
  closeLabel?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

export default function FilterModal({
  eyebrow,
  title,
  titleId,
  onClose,
  children,
  actions,
  width = 'md',
  closeAutoFocus = false,
  closeLabel = 'Tutup filter',
  initialFocusRef,
}: FilterModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useFocusTrap(panelRef, {
    active: true,
    onEscape: onClose,
    initialFocusRef: closeAutoFocus ? closeButtonRef : initialFocusRef,
  });

  return (
    <div
      className="site-filter-modal-backdrop fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-site-navy/55 p-6 below-640:items-end below-640:p-0"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`site-filter-modal-panel flex max-h-[calc(100vh-48px)] w-full flex-col overflow-hidden rounded-[28px] border border-site-line bg-white text-site-ink shadow-[0_30px_80px_-40px_--alpha(var(--color-site-navy)/55%)] outline-none below-640:max-h-[88vh] below-640:rounded-t-[26px] below-640:rounded-b-none below-640:border-x-0 below-640:border-b-0 ${
          width === 'sm' ? 'max-w-[480px]' : 'max-w-[520px]'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-7 pt-7 below-640:px-5 below-640:pt-6">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2
              id={titleId}
              className="mt-2 text-2xl leading-[1.25] font-extrabold tracking-[-0.02em] text-site-navy below-640:text-[21px]"
            >
              {title}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-site-line bg-white text-site-slate transition-[border-color,color,background-color] duration-200 hover:border-site-line-hover hover:bg-site-blue-50 hover:text-site-blue-600 [&_svg]:h-[18px] [&_svg]:w-[18px]"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-7 pt-4 below-640:px-5">{children}</div>

        <div className="flex shrink-0 justify-end gap-2.5 px-7 pt-5 pb-7 below-640:px-5 below-640:pt-[18px] below-640:pb-[calc(24px+env(safe-area-inset-bottom))]">
          {actions}
        </div>
      </div>
    </div>
  );
}
