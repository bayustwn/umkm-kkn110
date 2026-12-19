function parseDate(value: string): Date {
  // String "YYYY-MM-DD" dari <input type="date"> harus dibaca sebagai tanggal lokal,
  // bukan UTC, agar tidak bergeser sehari di zona waktu tertentu.
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }
  return new Date(value);
}

export function formatDate(tanggal: string): string {
  if (!tanggal) return '-';
  const date = parseDate(tanggal);
  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Mengembalikan tanggal lokal (zona waktu browser) dalam format YYYY-MM-DD. */
export function toLocalDateKey(value: string): string {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
