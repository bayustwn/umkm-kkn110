import { describe, expect, it } from 'vitest';
import { getResponsiveImageSource } from '@/utils/image';

describe('getResponsiveImageSource', () => {
  it('returns fallback dimensions for missing or invalid sources', () => {
    expect(getResponsiveImageSource(null, { widths: [320, 640] })).toEqual({
      width: 1200,
      height: 800,
    });
    expect(getResponsiveImageSource('not a url', { widths: [320, 640] })).toEqual({
      width: 1200,
      height: 800,
    });
    expect(
      getResponsiveImageSource(undefined, { widths: [320], fallbackWidth: 800, fallbackHeight: 600 }),
    ).toEqual({ width: 800, height: 600 });
  });

  it('keeps original src without srcSet for non-Pexels hosts', () => {
    const result = getResponsiveImageSource(
      'https://example.supabase.co/storage/v1/object/public/umkm/foto.jpg',
      { widths: [320, 640], sizes: '100vw' },
    );
    expect(result).toEqual({ width: 1200, height: 800 });
    expect(result.srcSet).toBeUndefined();
  });

  it('builds width and aspect-ratio-preserving height variants for Pexels', () => {
    const result = getResponsiveImageSource(
      'https://images.pexels.com/photos/1/a.jpeg?auto=compress&w=1200&h=800&fit=crop',
      { widths: [800, 320, 320, 1600], sizes: '(max-width: 640px) 100vw, 320px' },
    );
    expect(result.width).toBe(1200);
    expect(result.height).toBe(800);
    expect(result.sizes).toBe('(max-width: 640px) 100vw, 320px');
    expect(result.srcSet).toBe(
      [
        'https://images.pexels.com/photos/1/a.jpeg?auto=compress&w=320&h=213&fit=crop 320w',
        'https://images.pexels.com/photos/1/a.jpeg?auto=compress&w=800&h=533&fit=crop 800w',
        'https://images.pexels.com/photos/1/a.jpeg?auto=compress&w=1200&h=800&fit=crop 1200w',
      ].join(', '),
    );
  });

  it('omits height params when the original URL has no crop height', () => {
    const result = getResponsiveImageSource(
      'https://images.pexels.com/photos/1/a.jpeg?auto=compress&w=900',
      { widths: [300, 600] },
    );
    expect(result.width).toBe(900);
    expect(result.height).toBe(800);
    expect(result.sizes).toBe('100vw');
    expect(result.srcSet).toBe(
      [
        'https://images.pexels.com/photos/1/a.jpeg?auto=compress&w=300 300w',
        'https://images.pexels.com/photos/1/a.jpeg?auto=compress&w=600 600w',
      ].join(', '),
    );
  });

  it('returns no srcSet when fewer than two target widths remain', () => {
    const single = getResponsiveImageSource(
      'https://images.pexels.com/photos/1/a.jpeg?w=500&h=500',
      { widths: [500, 800] },
    );
    expect(single.srcSet).toBeUndefined();
    expect(single.width).toBe(500);
    expect(single.height).toBe(500);

    const none = getResponsiveImageSource('https://images.pexels.com/photos/1/a.jpeg', {
      widths: [0, -10],
    });
    expect(none).toEqual({ width: 1200, height: 800 });
  });
});
