import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
  ADMIN_HINT_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
} from '@/components/admin/styles';
import MapPicker from '@/components/MapPicker';
import ImageUpload from '@/components/ui/ImageUpload';
import PriceInput from '@/components/ui/PriceInput';
import StepIndicator from '@/components/ui/StepIndicator';
import { UMKM_FORM_STEPS } from '@/constants';
import useMultiStep from '@/hooks/useMultiStep';
import type { Category } from '@/types';
import {
  createEmptyProduct,
  type UmkmFormData,
  type UmkmFormProduct,
  type UmkmFormSubmitHelpers,
} from './umkmFormState';

interface UmkmFormProps {
  mode: 'create' | 'edit';
  initialData: UmkmFormData;
  currentImage?: string;
  categories: Category[];
  isSubmitting: boolean;
  onSubmit: (data: UmkmFormData, helpers: UmkmFormSubmitHelpers) => void | Promise<void>;
  onCancel: () => void;
}

export default function UmkmForm({
  mode,
  initialData,
  currentImage,
  categories,
  isSubmitting,
  onSubmit,
  onCancel,
}: UmkmFormProps) {
  const isEdit = mode === 'edit';
  const { step, next, prev } = useMultiStep(3);
  const [data, setData] = useState<UmkmFormData>(initialData);

  const updateField = <K extends keyof UmkmFormData>(field: K, value: UmkmFormData[K]) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handleProductChange = (
    index: number,
    field: keyof Pick<UmkmFormProduct, 'nama' | 'deskripsi' | 'harga' | 'foto'>,
    value: string | File | null,
  ) => {
    setData((prev) => ({
      ...prev,
      produk: prev.produk.map((product, productIndex) =>
        productIndex === index ? { ...product, [field]: value } : product,
      ),
    }));
  };

  const addProduct = () => {
    setData((prev) => ({ ...prev, produk: [...prev.produk, createEmptyProduct()] }));
  };

  const removeProduct = (index: number) => {
    setData((prev) => ({
      ...prev,
      produk: prev.produk.filter((_, productIndex) => productIndex !== index),
    }));
  };

  const canNext = (): boolean => {
    if (step === 1) {
      const hasRequiredFields = Boolean(
        data.nama.trim() && data.telp.trim() && data.deskripsi.trim() && data.kategori,
      );
      return isEdit ? hasRequiredFields : Boolean(data.foto && hasRequiredFields);
    }
    if (step === 2) return Boolean(data.alamat.trim());
    if (step === 3) {
      return (
        data.produk.length > 0 &&
        data.produk.every((product) => product.nama.trim() && product.harga.trim())
      );
    }
    return false;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (step < 3) {
      if (canNext()) next();
      return;
    }
    if (!canNext() || isSubmitting) return;

    const helpers: UmkmFormSubmitHelpers = {
      setProductSaved: (key, patch) => {
        setData((prev) => ({
          ...prev,
          produk: prev.produk.map((product) =>
            product.key === key ? { ...product, ...patch } : product,
          ),
        }));
      },
    };
    onSubmit(data, helpers);
  };

  return (
    <>
      <StepIndicator steps={UMKM_FORM_STEPS} currentStep={step} />
      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div className="flex flex-col gap-5 motion-safe:animate-site-panel-in">
            <div>
              <label htmlFor="umkm-foto" className={ADMIN_LABEL_CLASS}>
                Foto UMKM{isEdit ? '' : ' *'}
              </label>
              <ImageUpload
                id="umkm-foto"
                value={data.foto}
                currentImage={isEdit ? currentImage : undefined}
                onChange={(file) => updateField('foto', file)}
                placeholder="Upload Foto UMKM"
              />
            </div>

            <div>
              <label htmlFor="umkm-nama" className={ADMIN_LABEL_CLASS}>
                Nama UMKM
              </label>
              <input
                id="umkm-nama"
                type="text"
                placeholder="Nama UMKM"
                className={ADMIN_INPUT_CLASS}
                value={data.nama}
                onChange={(event) => updateField('nama', event.target.value)}
                maxLength={100}
                aria-describedby="umkm-nama-hint"
                required
              />
              <p id="umkm-nama-hint" className={ADMIN_HINT_CLASS}>
                Contoh. Bakso Urat Mantap
              </p>
            </div>

            <div>
              <label htmlFor="umkm-telp" className={ADMIN_LABEL_CLASS}>
                Nomor Telepon
              </label>
              <input
                id="umkm-telp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Nomor telepon"
                className={ADMIN_INPUT_CLASS}
                value={data.telp}
                onChange={(event) =>
                  updateField('telp', event.target.value.replace(/[^0-9]/g, ''))
                }
                maxLength={20}
                aria-describedby="umkm-telp-hint"
                required
              />
              <p id="umkm-telp-hint" className={ADMIN_HINT_CLASS}>
                Contoh. 081234567890
              </p>
            </div>

            <div>
              <label htmlFor="umkm-deskripsi" className={ADMIN_LABEL_CLASS}>
                Deskripsi UMKM
              </label>
              <textarea
                id="umkm-deskripsi"
                placeholder="Deskripsi UMKM anda"
                className={ADMIN_TEXTAREA_CLASS}
                value={data.deskripsi}
                onChange={(event) => updateField('deskripsi', event.target.value)}
                maxLength={191}
                aria-describedby="umkm-deskripsi-hint"
                required
              />
              <p id="umkm-deskripsi-hint" className={ADMIN_HINT_CLASS}>
                Jelaskan tentang UMKM anda
              </p>
            </div>

            <div>
              <label htmlFor="umkm-kategori" className={ADMIN_LABEL_CLASS}>
                Kategori
              </label>
              <select
                id="umkm-kategori"
                className={ADMIN_SELECT_CLASS}
                value={data.kategori}
                onChange={(event) => updateField('kategori', event.target.value)}
                required
              >
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-2 flex flex-wrap gap-3">
              <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY_CLASS}>
                Batal
              </button>
              <button
                type="button"
                onClick={next}
                disabled={!canNext()}
                className={ADMIN_BTN_PRIMARY_CLASS}
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-5 motion-safe:animate-site-panel-in">
            <div>
              <label htmlFor="umkm-alamat" className={ADMIN_LABEL_CLASS}>
                Alamat UMKM
              </label>
              <textarea
                id="umkm-alamat"
                placeholder={isEdit ? 'Alamat UMKM anda' : 'Alamat lengkap UMKM'}
                className={ADMIN_TEXTAREA_CLASS}
                value={data.alamat}
                onChange={(event) => updateField('alamat', event.target.value)}
                maxLength={191}
                aria-describedby="umkm-alamat-hint"
                required
              />
              <p id="umkm-alamat-hint" className={ADMIN_HINT_CLASS}>
                {isEdit ? 'Alamat lengkap UMKM anda' : 'Masukkan alamat lengkap UMKM'}
              </p>
            </div>

            <MapPicker
              onLocationSelect={(lat, lng) =>
                setData((prev) => ({ ...prev, latitude: lat, longitude: lng }))
              }
              initialLat={data.latitude}
              initialLng={data.longitude}
            />

            <div className="mt-2 flex flex-wrap gap-3">
              <button type="button" onClick={prev} className={ADMIN_BTN_SECONDARY_CLASS}>
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={next}
                disabled={!canNext()}
                className={ADMIN_BTN_PRIMARY_CLASS}
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4 motion-safe:animate-site-panel-in">
            <h2 className="text-lg leading-snug font-bold text-site-navy">Produk UMKM</h2>

            {data.produk.map((product, index) => (
              <div
                key={product.key}
                className="flex w-full flex-col gap-4 rounded-2xl border border-site-line bg-white p-4 md:flex-row md:items-start"
              >
                <div className="w-full md:w-auto md:shrink-0">
                  <label htmlFor={`product-foto-${product.key}`} className="sr-only">
                    Foto produk {index + 1}
                  </label>
                  <ImageUpload
                    id={`product-foto-${product.key}`}
                    value={product.foto}
                    currentImage={product.currentImage}
                    onChange={(file) => handleProductChange(index, 'foto', file)}
                    placeholder="Foto Produk"
                    className="h-50 w-full md:h-40 md:w-60"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div>
                    <label htmlFor={`product-nama-${product.key}`} className="sr-only">
                      Nama produk {index + 1}
                    </label>
                    <input
                      id={`product-nama-${product.key}`}
                      type="text"
                      placeholder="Nama Produk"
                      className={`${ADMIN_INPUT_CLASS} font-semibold`}
                      value={product.nama}
                      onChange={(event) =>
                        handleProductChange(index, 'nama', event.target.value)
                      }
                      maxLength={100}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor={`product-deskripsi-${product.key}`} className="sr-only">
                      Deskripsi produk {index + 1}
                    </label>
                    <input
                      id={`product-deskripsi-${product.key}`}
                      type="text"
                      placeholder="Deskripsi Produk"
                      className={ADMIN_INPUT_CLASS}
                      value={product.deskripsi}
                      onChange={(event) =>
                        handleProductChange(index, 'deskripsi', event.target.value)
                      }
                      maxLength={191}
                    />
                  </div>
                  <div>
                    <label htmlFor={`product-harga-${product.key}`} className="sr-only">
                      Harga produk {index + 1}
                    </label>
                    <PriceInput
                      id={`product-harga-${product.key}`}
                      value={product.harga}
                      onChange={(value) => handleProductChange(index, 'harga', value)}
                      placeholder="Harga"
                      required
                    />
                  </div>
                </div>

                {data.produk.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeProduct(index)}
                    className={`${ADMIN_BTN_SECONDARY_CLASS} shrink-0 self-end border-transparent text-site-red-strong hover:border-site-red-border hover:bg-site-red-soft md:self-start`}
                    aria-label={`Hapus produk ${index + 1}`}
                  >
                    <Trash2 aria-hidden="true" />
                    Hapus
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addProduct}
              className={`${ADMIN_BTN_SECONDARY_CLASS} w-fit`}
            >
              <Plus aria-hidden="true" />
              Tambah Produk
            </button>

            <div className="mt-2 flex flex-wrap gap-3">
              <button type="button" onClick={prev} className={ADMIN_BTN_SECONDARY_CLASS}>
                Sebelumnya
              </button>
              <button
                type="submit"
                disabled={!canNext() || isSubmitting}
                className={ADMIN_BTN_PRIMARY_CLASS}
              >
                {isSubmitting
                  ? isEdit
                    ? 'Memperbarui...'
                    : 'Menambahkan...'
                  : isEdit
                    ? 'Perbarui UMKM'
                    : 'Tambah UMKM'}
              </button>
            </div>
          </div>
        )}
      </form>
    </>
  );
}
