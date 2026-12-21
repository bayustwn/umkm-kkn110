import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_PAGE_CLASS,
} from '@/components/admin/styles';
import { AdminFormSkeleton } from '@/components/skeletons';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { umkmApi } from '@/api/umkmApi';
import { useCategories, useUmkmByIdAdmin } from '@/hooks/useUmkm';
import { usePageMeta } from '@/hooks/usePageMeta';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { appendUmkmFields } from '@/utils/umkmForm';
import UmkmForm from './UmkmForm';
import {
  createUmkmFormDataFromDetail,
  type UmkmFormData,
  type UmkmFormSubmitHelpers,
} from './umkmFormState';

export default function EditUmkm() {
  usePageMeta('Edit UMKM');
  const { id } = useParams<string>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: kategori = [] } = useCategories();
  const {
    data: umkmDetail,
    isLoading: isLoadingData,
    isError: isErrorData,
  } = useUmkmByIdAdmin(id);

  const [isLoading, setIsLoading] = useState(false);
  const [deletedProducts, setDeletedProducts] = useState<{
    umkmId: string | undefined;
    ids: string[];
  }>({ umkmId: undefined, ids: [] });
  const deletedProductIds = deletedProducts.umkmId === id ? deletedProducts.ids : [];

  const initialData = useMemo(
    () => (umkmDetail ? createUmkmFormDataFromDetail(umkmDetail) : null),
    [umkmDetail],
  );

  const handleSubmit = async (data: UmkmFormData, helpers: UmkmFormSubmitHelpers) => {
    if (!id || isLoading || !initialData) return;
    setIsLoading(true);

    // Produk yang dihapus diturunkan dari selisih data awal vs data submit,
    // lalu dikurangi yang sudah berhasil dihapus agar percobaan ulang aman.
    const removedProductIds = initialData.produk
      .map((product) => product.id)
      .filter(
        (productId): productId is string =>
          typeof productId === 'string' &&
          productId.length > 0 &&
          !deletedProductIds.includes(productId) &&
          !data.produk.some((product) => product.id === productId),
      );

    try {
      const formData = new FormData();
      appendUmkmFields(formData, data);
      await umkmApi.update(id, formData);

      for (const removedId of removedProductIds) {
        await umkmApi.deleteProduct(removedId);
        setDeletedProducts((prev) => {
          const currentIds = prev.umkmId === id ? prev.ids : [];
          return {
            umkmId: id,
            ids: currentIds.includes(removedId) ? currentIds : [...currentIds, removedId],
          };
        });
      }

      for (const produk of data.produk) {
        const productFormData = new FormData();
        productFormData.append('name', produk.nama.trim());
        productFormData.append('description', produk.deskripsi.trim());
        productFormData.append('price', produk.harga.trim());
        if (produk.foto) productFormData.append('image', produk.foto);

        if (produk.id) {
          await umkmApi.updateProduct(produk.id, productFormData);
        } else {
          productFormData.append('umkmId', id);
          const created = await umkmApi.registerProduct(productFormData);
          // Simpan id produk baru agar jika submit gagal di tengah jalan,
          // percobaan ulang memperbarui produk ini alih-alih menduplikasinya.
          helpers.setProductSaved(produk.key, {
            id: created.id,
            currentImage: created.image ?? '',
          });
        }
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['umkm'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
      toast.success('UMKM berhasil diperbarui!');
      navigate('/admin/umkm');
    } catch (error: unknown) {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['umkm'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
      toast.error(getErrorMessage(error, 'Gagal memperbarui UMKM'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingData) {
    return (
      <div className={ADMIN_PAGE_CLASS}>
        <AdminPageHeader
          title="Edit UMKM"
          description="Perbarui data UMKM yang sudah ada"
        />
        <AdminFormSkeleton />
      </div>
    );
  }

  if (isErrorData || !umkmDetail || !initialData) {
    return (
      <div className={ADMIN_PAGE_CLASS}>
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-site-line bg-white p-6">
          <div>
            <h1 className="text-2xl leading-tight font-extrabold tracking-[-0.02em] text-site-navy">
              UMKM tidak ditemukan
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-site-slate">
              Data UMKM tidak tersedia atau telah dihapus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/umkm')}
            className={ADMIN_BTN_PRIMARY_CLASS}
          >
            Kembali ke Kelola UMKM
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <LoadingOverlay isLoading={isLoading} message="Memperbarui UMKM..." />
      <AdminPageHeader
        title="Edit UMKM"
        description="Perbarui data UMKM yang sudah ada"
      />
      <div className="rounded-2xl border border-site-line bg-white p-5 md:p-6">
        <UmkmForm
          key={umkmDetail.id}
          mode="edit"
          initialData={initialData}
          currentImage={umkmDetail.image ?? ''}
          categories={kategori}
          isSubmitting={isLoading}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/umkm')}
        />
      </div>
    </div>
  );
}
