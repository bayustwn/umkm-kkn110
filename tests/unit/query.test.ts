import { describe, expect, it } from 'vitest';
import { getListParam, setListParam, setSearchParam } from '@/utils/queryParams';
import { applyUmkmQuery, parseUmkmQuery } from '@/utils/umkmQuery';
import {
  applyNewsQuery,
  isValidDateKey,
  parseNewsQuery,
  NEWS_QUERY_KEYS,
} from '@/utils/newsQuery';

describe('queryParams helpers', () => {
  it('reads trimmed, unique, non-empty list params', () => {
    const params = new URLSearchParams('kategori=Fashion&kategori=%20Kue%20%26%20Roti%20&kategori=&kategori=Fashion');
    expect(getListParam(params, 'kategori')).toEqual(['Fashion', 'Kue & Roti']);
    expect(getListParam(params, 'missing')).toEqual([]);
  });

  it('sets or deletes a trimmed search param', () => {
    const params = new URLSearchParams('q=lama');
    setSearchParam(params, 'q', '  baru  ');
    expect(params.get('q')).toBe('  baru  ');
    setSearchParam(params, 'q', '   ');
    expect(params.has('q')).toBe(false);
  });

  it('replaces list params without duplicates', () => {
    const params = new URLSearchParams('kategori=lama&q=test');
    setListParam(params, 'kategori', [' A ', 'B', 'A', '', '  ']);
    expect(params.getAll('kategori')).toEqual(['A', 'B']);
    expect(params.get('q')).toBe('test');
  });
});

describe('umkmQuery', () => {
  it('parses defaults and existing params', () => {
    expect(parseUmkmQuery(new URLSearchParams())).toEqual({ search: '', categories: [] });
    expect(parseUmkmQuery(new URLSearchParams('q=batik&kategori=Fashion&kategori=Kuliner'))).toEqual({
      search: 'batik',
      categories: ['Fashion', 'Kuliner'],
    });
  });

  it('applies patches while preserving unrelated params', () => {
    const base = new URLSearchParams('q=batik&kategori=Fashion&other=1');
    const next = applyUmkmQuery(base, { search: '', categories: ['Kuliner', 'Kuliner'] });
    expect(next.get('q')).toBeNull();
    expect(next.getAll('kategori')).toEqual(['Kuliner']);
    expect(next.get('other')).toBe('1');
    expect(base.get('q')).toBe('batik');
  });
});

describe('newsQuery', () => {
  it('validates date keys', () => {
    expect(isValidDateKey('2026-12-21')).toBe(true);
    expect(isValidDateKey('2026-02-30')).toBe(false);
    expect(isValidDateKey('21-12-2026')).toBe(false);
    expect(isValidDateKey('')).toBe(false);
  });

  it('parses defaults and rejects invalid ranges/pages', () => {
    expect(parseNewsQuery(new URLSearchParams())).toEqual({
      search: '',
      start: '',
      end: '',
      page: 1,
    });
    expect(
      parseNewsQuery(new URLSearchParams('q=umkm&mulai=2026-12-10&selesai=2026-12-01&halaman=2')),
    ).toEqual({ search: 'umkm', start: '', end: '', page: 2 });
    expect(
      parseNewsQuery(new URLSearchParams('mulai=2026-13-01&selesai=2026-12-31&halaman=0')),
    ).toEqual({ search: '', start: '', end: '', page: 1 });
    expect(
      parseNewsQuery(new URLSearchParams('mulai=2026-12-01&selesai=2026-12-31&halaman=abc')),
    ).toEqual({ search: '', start: '2026-12-01', end: '2026-12-31', page: 1 });
  });

  it('applies search, valid ranges, and pages', () => {
    const base = new URLSearchParams('utm=1');
    const withRange = applyNewsQuery(base, { start: '2026-12-01', end: '2026-12-31', page: 3 });
    expect(withRange.get(NEWS_QUERY_KEYS.start)).toBe('2026-12-01');
    expect(withRange.get(NEWS_QUERY_KEYS.end)).toBe('2026-12-31');
    expect(withRange.get(NEWS_QUERY_KEYS.page)).toBe('3');
    expect(withRange.get('utm')).toBe('1');

    const withSearch = applyNewsQuery(withRange, { search: '  batik ' });
    expect(withSearch.get(NEWS_QUERY_KEYS.search)).toBe('  batik ');

    const cleared = applyNewsQuery(withSearch, { start: '', end: '', page: 1, search: '' });
    expect(cleared.get(NEWS_QUERY_KEYS.start)).toBeNull();
    expect(cleared.get(NEWS_QUERY_KEYS.end)).toBeNull();
    expect(cleared.get(NEWS_QUERY_KEYS.page)).toBeNull();
    expect(cleared.get(NEWS_QUERY_KEYS.search)).toBeNull();
    expect(cleared.get('utm')).toBe('1');
  });

  it('clears the range when a patched range becomes invalid', () => {
    const params = new URLSearchParams('mulai=2026-12-01&selesai=2026-12-31');
    const invalid = applyNewsQuery(params, { start: '2027-01-01' });
    expect(invalid.has(NEWS_QUERY_KEYS.start)).toBe(false);
    expect(invalid.has(NEWS_QUERY_KEYS.end)).toBe(false);
    expect(applyNewsQuery(params, { page: -2 }).has(NEWS_QUERY_KEYS.page)).toBe(false);
  });
});
