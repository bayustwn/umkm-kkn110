import { setSearchParam } from './queryParams';

export const NEWS_QUERY_KEYS = {
  search: 'q',
  start: 'mulai',
  end: 'selesai',
  page: 'halaman',
} as const;

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface NewsQueryState {
  search: string;
  start: string;
  end: string;
  page: number;
}

export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseNewsQuery(params: URLSearchParams): NewsQueryState {
  const search = params.get(NEWS_QUERY_KEYS.search) ?? '';
  const rawStart = params.get(NEWS_QUERY_KEYS.start) ?? '';
  const rawEnd = params.get(NEWS_QUERY_KEYS.end) ?? '';
  const hasValidRange =
    isValidDateKey(rawStart) && isValidDateKey(rawEnd) && rawStart <= rawEnd;

  const rawPage = Number(params.get(NEWS_QUERY_KEYS.page) ?? '1');
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  return {
    search,
    start: hasValidRange ? rawStart : '',
    end: hasValidRange ? rawEnd : '',
    page,
  };
}

export function applyNewsQuery(
  params: URLSearchParams,
  patch: Partial<NewsQueryState>,
): URLSearchParams {
  const next = new URLSearchParams(params);

  if (patch.search !== undefined) {
    setSearchParam(next, NEWS_QUERY_KEYS.search, patch.search);
  }

  if (patch.start !== undefined || patch.end !== undefined) {
    const current = parseNewsQuery(params);
    const start = patch.start ?? current.start;
    const end = patch.end ?? current.end;
    if (isValidDateKey(start) && isValidDateKey(end) && start <= end) {
      next.set(NEWS_QUERY_KEYS.start, start);
      next.set(NEWS_QUERY_KEYS.end, end);
    } else {
      next.delete(NEWS_QUERY_KEYS.start);
      next.delete(NEWS_QUERY_KEYS.end);
    }
  }

  if (patch.page !== undefined) {
    if (Number.isInteger(patch.page) && patch.page > 1) {
      next.set(NEWS_QUERY_KEYS.page, String(patch.page));
    } else {
      next.delete(NEWS_QUERY_KEYS.page);
    }
  }

  return next;
}
