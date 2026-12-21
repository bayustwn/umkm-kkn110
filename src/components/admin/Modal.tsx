import { useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '@/components/icons';
import { useFocusTrap } from '@/hooks/useFocusTrap';

type ModalSize = 'sm' | 'md' | 'lg';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  titleId?: string;
  ariaLabel?: string;
  children: ReactNode;
  size?: ModalSize;
  initialFocusRef?: RefObject<HTMLElement | null>;
  closeOnBackdrop?: boolean;
  panelClassName?: string;
  backdropClassName?: string;
  showCloseButton?: boolean;
  closeLabel?: string;
  variant?: 'dialog' | 'sheet';
}

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
};

export default function Modal({
  open,
  onClose,
  title,
  titleId,
  ariaLabel,
  children,
  size = 'md',
  initialFocusRef,
  closeOnBackdrop = true,
  panelClassName = '',
  backdropClassName = '',
  showCloseButton = false,
  closeLabel = 'Tutup dialog',
  variant = 'dialog',
}: ModalProps) {
  const generatedTitleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const resolvedTitleId = titleId ?? generatedTitleId;

  useFocusTrap(panelRef, {
    active: open,
    onEscape: onClose,
    initialFocusRef: initialFocusRef ?? (showCloseButton ? closeButtonRef : undefined),
  });

  if (!open || typeof document === 'undefined') return null;

  const isSheet = variant === 'sheet';

  const hasAccessibleTitle = Boolean(title || titleId);

  return createPortal(
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-site-navy/55 p-4 admin-portal font-site md:p-6 ${
        isSheet ? 'max-md:items-end max-md:p-0' : ''
      } ${backdropClassName}`}
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={hasAccessibleTitle ? resolvedTitleId : undefined}
        aria-label={hasAccessibleTitle ? undefined : ariaLabel}
        className={`relative my-auto max-h-[calc(100vh-48px)] w-full overflow-y-auto rounded-2xl border border-site-line bg-white p-6 text-site-ink shadow-[0_30px_80px_-40px_--alpha(var(--color-site-navy)/55%)] outline-none animate-site-modal-in motion-reduce:animate-none max-md:max-h-[88vh] ${
          SIZE_CLASS[size]
        } ${
          isSheet
            ? 'max-md:my-0 max-md:max-h-[85vh] max-md:max-w-none max-md:animate-site-sheet-in max-md:rounded-t-2xl max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0'
            : ''
        } ${panelClassName}`}
      >
        {(title || showCloseButton) && (
          <div className="mb-4 flex items-start justify-between gap-4">
            {title ? (
              <h2
                id={resolvedTitleId}
                className="text-lg leading-snug font-extrabold tracking-[-0.01em] text-site-navy"
              >
                {title}
              </h2>
            ) : (
              <span />
            )}
            {showCloseButton && (
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-site-line bg-white text-site-slate transition-[border-color,color,background-color] duration-200 hover:border-site-line-hover hover:bg-site-blue-50 hover:text-site-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-blue-500 [&_svg]:h-[18px] [&_svg]:w-[18px]"
              >
                <CloseIcon />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
