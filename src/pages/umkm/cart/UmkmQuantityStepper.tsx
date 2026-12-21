import { Minus, Plus } from 'lucide-react';
import { MAX_CART_QUANTITY } from '@/utils/umkmCart';

const STEPPER_BUTTON_CLASS =
  'inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,opacity,transform] duration-200 disabled:cursor-not-allowed disabled:opacity-35 motion-safe:active:scale-95';

const DECREMENT_BUTTON_CLASS = `${STEPPER_BUTTON_CLASS} text-site-navy hover:bg-site-blue-50 active:bg-site-blue-100 disabled:hover:bg-transparent`;
const INCREMENT_BUTTON_CLASS = `${STEPPER_BUTTON_CLASS} bg-site-blue-50 text-site-blue-600 hover:bg-site-blue-500 hover:text-white disabled:bg-transparent disabled:text-site-navy disabled:hover:bg-transparent disabled:hover:text-site-navy`;

interface UmkmQuantityStepperProps {
  itemName: string;
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  min?: number;
  max?: number;
  className?: string;
}

export default function UmkmQuantityStepper({
  itemName,
  quantity,
  onDecrement,
  onIncrement,
  min = 0,
  max = MAX_CART_QUANTITY,
  className = '',
}: UmkmQuantityStepperProps) {
  const decrementDisabled = quantity <= min;
  const incrementDisabled = quantity >= max;

  return (
    <div
      className={`inline-flex h-11 items-center rounded-full border border-site-line-strong bg-white p-0.5 ${className}`}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={decrementDisabled}
        aria-label={`Kurangi jumlah ${itemName}`}
        className={DECREMENT_BUTTON_CLASS}
      >
        <Minus size={15} strokeWidth={2.6} aria-hidden="true" />
      </button>
      <span
        className={`min-w-7 flex-1 text-center text-[13px] leading-none font-extrabold tabular-nums ${
          quantity > 0 ? 'text-site-blue-600' : 'text-site-muted'
        }`}
        aria-live="polite"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={incrementDisabled}
        aria-label={`Tambah jumlah ${itemName}`}
        title={incrementDisabled ? `Maksimal ${max} item` : undefined}
        className={INCREMENT_BUTTON_CLASS}
      >
        <Plus size={15} strokeWidth={2.6} aria-hidden="true" />
      </button>
    </div>
  );
}
