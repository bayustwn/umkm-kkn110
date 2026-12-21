import { getListParam, setListParam, setSearchParam } from './queryParams';

export const UMKM_QUERY_KEYS = {
  search: 'q',
  categories: 'kategori',
} as const;

export interface UmkmQueryState {
  search: string;
  categories: string[];
}

export function parseUmkmQuery(params: URLSearchParams): UmkmQueryState {
  return {
    search: params.get(UMKM_QUERY_KEYS.search) ?? '',
    categories: getListParam(params, UMKM_QUERY_KEYS.categories),
  };
}

export function applyUmkmQuery(
  params: URLSearchParams,
  patch: Partial<UmkmQueryState>,
): URLSearchParams {
  const next = new URLSearchParams(params);

  if (patch.search !== undefined) {
    setSearchParam(next, UMKM_QUERY_KEYS.search, patch.search);
  }
  if (patch.categories !== undefined) {
    setListParam(next, UMKM_QUERY_KEYS.categories, patch.categories);
  }

  return next;
}
