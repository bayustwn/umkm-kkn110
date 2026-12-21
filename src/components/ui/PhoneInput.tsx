import { useRef, useState, type ChangeEvent } from 'react';
import {
  getNationalPhoneNumber,
  isValidPhoneNumber,
  sanitizePhoneNational,
} from '@/utils/phone';

const PHONE_PREFIX = '+62';
const MAX_NATIONAL_DIGITS = 13;

interface PhoneInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  'aria-describedby'?: string;
}

export default function PhoneInput({
  id,
  value,
  onChange,
  placeholder = '81234567890',
  required = false,
  className = '',
  'aria-describedby': ariaDescribedBy,
}: PhoneInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);
  const nationalNumber = getNationalPhoneNumber(value);
  const isComplete = isValidPhoneNumber(value);
  const showError = !isComplete && (touched || nationalNumber.length > 0);

  let errorMessage = '';
  if (!isComplete) {
    if (nationalNumber.length === 0) {
      errorMessage = touched ? 'Nomor telepon wajib diisi.' : '';
    } else if (!nationalNumber.startsWith('8')) {
      errorMessage = 'Nomor telepon harus diawali angka 8 setelah +62.';
    } else if (nationalNumber.length < 9) {
      errorMessage = 'Nomor telepon minimal 9 digit setelah +62.';
    }
  }

  const describedBy =
    [ariaDescribedBy, showError ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;

    if (!raw) {
      onChange('');
      return;
    }

    const digits = raw.replace(/\D/g, '');
    const national = sanitizePhoneNational(digits).slice(0, MAX_NATIONAL_DIGITS);

    if (!digits || !national.startsWith('8')) {
      event.target.value = nationalNumber;
      return;
    }

    onChange(`${PHONE_PREFIX}${national}`);
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5">
      <div
        className={`flex w-full min-w-0 cursor-text overflow-hidden rounded-xl border bg-site-surface-soft transition-[border-color,background-color,box-shadow] duration-200 focus-within:bg-white focus-within:ring-4 ${
          showError
            ? 'border-site-red/55 focus-within:border-site-red focus-within:ring-site-red/15'
            : 'border-site-line-strong hover:border-site-line-hover focus-within:border-site-blue-500 focus-within:ring-site-blue-500/15'
        } ${className}`}
        onClick={() => inputRef.current?.focus()}
      >
        <span className="inline-flex shrink-0 items-center border-r border-site-line bg-site-blue-50/70 px-3.5 text-sm leading-[1.45] font-bold text-site-navy select-none">
          {PHONE_PREFIX}
        </span>
        <input
          ref={inputRef}
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          pattern="8[0-9]*"
          minLength={9}
          maxLength={MAX_NATIONAL_DIGITS}
          placeholder={placeholder}
          required={required}
          aria-invalid={showError || undefined}
          aria-describedby={describedBy}
          value={nationalNumber}
          onChange={handleChange}
          onBlur={() => setTouched(true)}
          className="min-w-0 flex-1 bg-transparent px-3.5 py-[11px] text-sm leading-[1.45] text-site-navy outline-none placeholder:text-site-muted-light"
        />
      </div>
      {showError && errorMessage && (
        <p
          id={`${id}-error`}
          className="text-xs leading-[1.5] font-semibold text-site-red"
          aria-live="polite"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
