const PEXELS_HOST = 'images.pexels.com';
const DEFAULT_IMAGE_WIDTH = 1200;
const DEFAULT_IMAGE_HEIGHT = 800;

interface ResponsiveSourceOptions {
  widths: number[];
  sizes?: string;
  fallbackWidth?: number;
  fallbackHeight?: number;
}

export interface ResponsiveImageSource {
  srcSet?: string;
  sizes?: string;
  width: number;
  height: number;
}

function parsePositiveInt(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function buildPexelsVariant(base: URL, width: number, height: number | null): string {
  const variant = new URL(base.toString());
  variant.searchParams.set('w', String(width));
  if (height !== null) {
    variant.searchParams.set('h', String(height));
  }
  return variant.toString();
}

export function getResponsiveImageSource(
  src: string | null | undefined,
  {
    widths,
    sizes,
    fallbackWidth = DEFAULT_IMAGE_WIDTH,
    fallbackHeight = DEFAULT_IMAGE_HEIGHT,
  }: ResponsiveSourceOptions,
): ResponsiveImageSource {
  if (!src) return { width: fallbackWidth, height: fallbackHeight };

  try {
    const url = new URL(src, 'https://placeholder.local');
    if (url.hostname !== PEXELS_HOST) {
      return { width: fallbackWidth, height: fallbackHeight };
    }

    const originalWidth = parsePositiveInt(url.searchParams.get('w'));
    const originalHeight = parsePositiveInt(url.searchParams.get('h'));
    const width = originalWidth ?? fallbackWidth;
    const height = originalHeight ?? fallbackHeight;
    const hasCropHeight = originalHeight !== null;

    const targetWidths = Array.from(
      new Set(widths.filter((entry) => entry > 0).map((entry) => Math.min(entry, width))),
    ).sort((a, b) => a - b);

    if (targetWidths.length < 2) {
      return { width, height };
    }

    const srcSet = targetWidths
      .map((targetWidth) => {
        const targetHeight = hasCropHeight
          ? Math.max(1, Math.round((targetWidth * height) / width))
          : null;
        return `${buildPexelsVariant(url, targetWidth, targetHeight)} ${targetWidth}w`;
      })
      .join(', ');

    return {
      srcSet,
      sizes: sizes ?? '100vw',
      width,
      height,
    };
  } catch {
    return { width: fallbackWidth, height: fallbackHeight };
  }
}
