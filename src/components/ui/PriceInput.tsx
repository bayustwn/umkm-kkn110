import { useLayoutEffect, useRef, type ChangeEvent } from 'react';
import { formatPriceDigits, sanitizePriceDigits } from '@/utils/price';

interface PriceInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  'aria-describedby'?: string;
}

export default function PriceInput({
  id,
  value,
  onChange,
  placeholder = '10.000',
  required = false,
  className = '',
  'aria-describedby': ariaDescribedBy,
}: PriceInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaretRef = useRef<number | null>(null);
  const formattedValue = formatPriceDigits(value);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const caret = pendingCaretRef.current;
    if (!input || caret === null) return;
    pendingCaretRef.current = null;
    input.setSelectionRange(caret, caret);
  }, [value]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;
    const digits = sanitizePriceDigits(raw);
    const formatted = formatPriceDigits(digits);

    let nextCaret = 0;
    let seenDigits = 0;
    const targetDigits = Math.min(digitsBeforeCaret, digits.length);
    while (nextCaret < formatted.length && seenDigits < targetDigits) {
      if (/\d/.test(formatted[nextCaret])) seenDigits += 1;
      nextCaret += 1;
    }

    if (digits === value) {
      input.value = formatted;
      input.setSelectionRange(nextCaret, nextCaret);
      return;
    }

    pendingCaretRef.current = nextCaret;
    onChange(digits);
  };

  return (
    <div
      className={`flex w-full min-w-0 cursor-text overflow-hidden rounded-xl border border-site-line-strong bg-site-surface-soft transition-[border-color,background-color,box-shadow] duration-200 hover:border-site-line-hover focus-within:border-site-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-site-blue-500/15 ${className}`}
      onClick={() => inputRef.current?.focus()}
    >
      <span className="inline-flex shrink-0 items-center border-r border-site-line bg-site-blue-50/70 px-3.5 text-sm leading-[1.45] font-bold text-site-navy select-none">
        Rp
      </span>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        required={required}
        aria-describedby={ariaDescribedBy}
        value={formattedValue}
        onChange={handleChange}
        className="min-w-0 flex-1 bg-transparent px-3.5 py-[11px] text-sm leading-[1.45] font-semibold tabular-nums text-site-navy outline-none placeholder:font-normal placeholder:text-site-muted-light"
      />
    </div>
  );
}
