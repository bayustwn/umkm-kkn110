import type { ImgHTMLAttributes } from 'react';
import { getResponsiveImageSource } from '@/utils/image';

interface ResponsiveImageProps
  extends Omit<
    ImgHTMLAttributes<HTMLImageElement>,
    'src' | 'srcSet' | 'sizes' | 'width' | 'height' | 'loading' | 'decoding'
  > {
  src: string;
  alt: string;
  widths: number[];
  sizes?: string;
  fallbackWidth?: number;
  fallbackHeight?: number;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
}

export default function ResponsiveImage({
  src,
  alt,
  widths,
  sizes,
  fallbackWidth,
  fallbackHeight,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}: ResponsiveImageProps) {
  const source = getResponsiveImageSource(src, {
    widths,
    sizes,
    fallbackWidth,
    fallbackHeight,
  });

  return (
    <img
      {...rest}
      src={src}
      alt={alt}
      srcSet={source.srcSet}
      sizes={source.sizes}
      width={source.width}
      height={source.height}
      loading={loading}
      decoding={decoding}
    />
  );
}
