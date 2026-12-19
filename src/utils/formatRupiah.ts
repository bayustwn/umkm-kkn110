export function formatRupiah(value: number | null | undefined): string {
  if (value === null || value === undefined) return '-';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '-';
  return `Rp ${numeric.toLocaleString('id-ID', { maximumFractionDigits: 0 })}`;
}
