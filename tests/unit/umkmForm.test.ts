import { describe, expect, it } from 'vitest';
import { appendUmkmFields, buildUmkmCreateFormData } from '@/utils/umkmForm';

const baseData = {
  nama: '  Batik Ayu  ',
  telp: ' 08123456789 ',
  deskripsi: '  Batik lokal  ',
  kategori: 'cat-1',
  alamat: '  Jl. Manukan 1  ',
  latitude: -7.259,
  longitude: 112.676,
};

describe('appendUmkmFields', () => {
  it('appends trimmed UMKM fields and optional image', () => {
    const foto = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });
    const form = new FormData();
    appendUmkmFields(form, { ...baseData, foto });

    expect(form.get('name')).toBe('Batik Ayu');
    expect(form.get('phone')).toBe('08123456789');
    expect(form.get('description')).toBe('Batik lokal');
    expect(form.get('categoryId')).toBe('cat-1');
    expect(form.get('address')).toBe('Jl. Manukan 1');
    expect(form.get('latitude')).toBe('-7.259');
    expect(form.get('longitude')).toBe('112.676');
    expect(form.get('image')).toBeInstanceOf(File);
  });

  it('throws when requireImage is set and no foto is provided', () => {
    const form = new FormData();
    expect(() =>
      appendUmkmFields(form, { ...baseData, foto: null }, { requireImage: true }),
    ).toThrow('Foto UMKM wajib diisi');
  });
});

describe('buildUmkmCreateFormData', () => {
  it('serializes products and product images', () => {
    const foto = new File(['x'], 'umkm.jpg', { type: 'image/jpeg' });
    const foto1 = new File(['x'], 'p1.jpg', { type: 'image/jpeg' });
    const form = buildUmkmCreateFormData({
      ...baseData,
      foto,
      produk: [
        { nama: ' Scrunchie ', deskripsi: ' Kain ', harga: ' 10000 ', foto: foto1 },
        { nama: 'Kemeja', deskripsi: '', harga: '19000', foto: null },
      ],
    });

    expect(form.get('productImage_0')).toBeInstanceOf(File);
    expect(form.get('productImage_1')).toBeNull();
    expect(JSON.parse(String(form.get('products')))).toEqual([
      { name: 'Scrunchie', description: 'Kain', price: '10000' },
      { name: 'Kemeja', description: '', price: '19000' },
    ]);
  });

  it('requires the UMKM photo', () => {
    expect(() =>
      buildUmkmCreateFormData({ ...baseData, foto: null, produk: [] }),
    ).toThrow('Foto UMKM wajib diisi');
  });
});
