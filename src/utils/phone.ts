export function buildWhatsAppUrl(number: string, message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

const PHONE_NATIONAL_PATTERN = /^8\d{8,12}$/;

export function sanitizePhoneNational(input: string): string {
  let digits = input.replace(/\D/g, '');
  digits = digits.replace(/^0+/, '');
  if (digits.startsWith('62')) digits = digits.slice(2);
  digits = digits.replace(/^0+/, '');
  return digits;
}

export function getNationalPhoneNumber(phone: string | null | undefined): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (digits.startsWith('62')) return digits.slice(2);
  return digits.replace(/^0+/, '');
}

export function isValidPhoneNumber(phone: string | null | undefined): boolean {
  return PHONE_NATIONAL_PATTERN.test(getNationalPhoneNumber(phone));
}

export function normalizePhoneNumber(phone: string | null | undefined, fallback = ''): string {
  let digits = (phone ?? '').replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith('8')) {
    digits = `62${digits}`;
  }
  return digits;
}
