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
