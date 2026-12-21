import { useId, useRef, type ReactNode } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import Modal from '@/components/admin/Modal';
import {
  ADMIN_BTN_DANGER_CLASS,
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
} from '@/components/admin/styles';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: ReactNode;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  variant?: 'danger' | 'success' | 'primary';
}

const VARIANT_STYLES = {
  danger: {
    iconBg: 'bg-site-red-soft',
    iconColor: 'text-site-red-strong',
    button: ADMIN_BTN_DANGER_CLASS,
    Icon: Trash2,
  },
  success: {
    iconBg: 'bg-site-green-soft',
    iconColor: 'text-site-green',
    button: ADMIN_BTN_PRIMARY_CLASS,
    Icon: Check,
  },
  primary: {
    iconBg: 'bg-site-blue-100',
    iconColor: 'text-site-blue-600',
    button: ADMIN_BTN_PRIMARY_CLASS,
    Icon: Plus,
  },
} as const;

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  isLoading = false,
  variant = 'danger',
}: ConfirmModalProps) {
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const style = VARIANT_STYLES[variant];
  const { Icon } = style;

  return (
    <Modal
      open={isOpen}
      onClose={() => {
        if (!isLoading) onClose();
      }}
      titleId={titleId}
      size="sm"
      initialFocusRef={cancelRef}
      closeOnBackdrop={!isLoading}
    >
      <div className="text-center">
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${style.iconBg}`}
          aria-hidden="true"
        >
          <Icon className={`h-6 w-6 ${style.iconColor}`} />
        </div>
        <h2
          id={titleId}
          className="mb-2 text-lg leading-snug font-extrabold tracking-[-0.01em] text-site-navy"
        >
          {title}
        </h2>
        <div className="mb-6 text-sm leading-relaxed text-site-slate">{message}</div>
        <div className="flex justify-center gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className={ADMIN_BTN_SECONDARY_CLASS}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            aria-busy={isLoading || undefined}
            className={style.button}
          >
            {isLoading ? 'Memproses...' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
