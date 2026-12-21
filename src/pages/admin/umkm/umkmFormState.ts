import type { Umkm } from '@/types';

export const DEFAULT_LAT = -7.2591052;
export const DEFAULT_LNG = 112.6764528;

export interface UmkmFormProduct {
  key: string;
  id: string | null;
  nama: string;
  deskripsi: string;
  harga: string;
  foto: File | null;
  currentImage: string;
}

export interface UmkmFormData {
  nama: string;
  telp: string;
  deskripsi: string;
  kategori: string;
  alamat: string;
  latitude: number;
  longitude: number;
  foto: File | null;
  produk: UmkmFormProduct[];
}

export interface UmkmFormSubmitHelpers {
  setProductSaved: (
    key: string,
    patch: { id: string; currentImage: string },
  ) => void;
}

export function createEmptyProduct(): UmkmFormProduct {
  return {
    key: crypto.randomUUID(),
    id: null,
    nama: '',
    deskripsi: '',
    harga: '',
    foto: null,
    currentImage: '',
  };
}

export function createEmptyUmkmFormData(): UmkmFormData {
  return {
    nama: '',
    telp: '',
    deskripsi: '',
    kategori: '',
    alamat: '',
    latitude: DEFAULT_LAT,
    longitude: DEFAULT_LNG,
    foto: null,
    produk: [createEmptyProduct()],
  };
}

export function createUmkmFormDataFromDetail(umkm: Umkm): UmkmFormData {
  return {
    nama: umkm.name,
    telp: umkm.phone,
    deskripsi: umkm.description,
    kategori: umkm.category.id,
    alamat: umkm.address,
    latitude: umkm.latitude ?? DEFAULT_LAT,
    longitude: umkm.longitude ?? DEFAULT_LNG,
    foto: null,
    produk: umkm.product.map((product) => ({
      key: product.id,
      id: product.id,
      nama: product.name,
      deskripsi: product.description || '',
      harga: product.price.toString(),
      foto: null,
      currentImage: product.image || '',
    })),
  };
}
