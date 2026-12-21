import { useEffect } from 'react';

const SITE_NAME = 'UMKM Manukan Wetan';
const DEFAULT_DESCRIPTION =
  'Website resmi UMKM Manukan Wetan: temukan produk dan layanan UMKM lokal Surabaya.';

/**
 * Keeps `document.title` and the meta description in sync with the active page.
 */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;

    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta) {
      meta.content = description ?? DEFAULT_DESCRIPTION;
    }
  }, [title, description]);
}
