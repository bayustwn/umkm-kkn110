export const MAX_PRICE = 9_999_999_999.99;
const MAX_PRICE_DIGITS = 10;

export function sanitizePriceDigits(input: string): string {
  return input
    .replace(/\D/g, '')
    .replace(/^0+/, '')
    .slice(0, MAX_PRICE_DIGITS);
}

export function formatPriceDigits(value: string): string {
  const digits = sanitizePriceDigits(value);
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function isValidPrice(value: string | number | null | undefined): boolean {
  if (value === null || value === undefined) return false;
  const raw = String(value).trim();
  if (!/^\d+$/.test(raw)) return false;
  const numeric = Number(raw);
  return Number.isFinite(numeric) && numeric > 0 && numeric <= MAX_PRICE;
}
