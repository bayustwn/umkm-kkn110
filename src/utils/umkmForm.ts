export interface UmkmFormBase {
  foto: File | null;
  nama: string;
  telp: string;
  deskripsi: string;
  kategori: string;
  alamat: string;
  latitude: number;
  longitude: number;
}

export interface UmkmFormProduct {
  nama: string;
  deskripsi: string;
  harga: string;
  foto: File | null;
}

export interface UmkmFormValues extends UmkmFormBase {
  produk: UmkmFormProduct[];
}

export function appendUmkmFields(
  form: FormData,
  data: UmkmFormBase,
  options: { requireImage?: boolean } = {},
): void {
  if (data.foto) {
    form.append('image', data.foto);
  } else if (options.requireImage) {
    throw new Error('Foto UMKM wajib diisi');
  }
  form.append('name', data.nama.trim());
  form.append('address', data.alamat.trim());
  form.append('phone', data.telp.trim());
  form.append('description', data.deskripsi.trim());
  form.append('categoryId', data.kategori);
  form.append('latitude', data.latitude.toString());
  form.append('longitude', data.longitude.toString());
}

export function buildUmkmCreateFormData(data: UmkmFormValues): FormData {
  const form = new FormData();
  appendUmkmFields(form, data, { requireImage: true });

  const products = data.produk.map((product, index) => {
    if (product.foto) {
      form.append(`productImage_${index}`, product.foto);
    }
    return {
      name: product.nama.trim(),
      description: product.deskripsi.trim(),
      price: product.harga.trim(),
    };
  });
  form.append('products', JSON.stringify(products));

  return form;
}
