import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { ADMIN_PAGE_CLASS } from '@/components/admin/styles';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { umkmApi } from '@/api/umkmApi';
import { useCategories } from '@/hooks/useUmkm';
import { usePageMeta } from '@/hooks/usePageMeta';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { buildUmkmCreateFormData } from '@/utils/umkmForm';
import UmkmForm from './UmkmForm';
import { createEmptyUmkmFormData, type UmkmFormData } from './umkmFormState';

export default function AddUmkm() {
  usePageMeta('Tambah UMKM');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: kategori = [] } = useCategories();

  const [isLoading, setIsLoading] = useState(false);
  const [initialData] = useState<UmkmFormData>(createEmptyUmkmFormData);

  const handleSubmit = async (data: UmkmFormData) => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const formData = buildUmkmCreateFormData(data);
      await umkmApi.createAdmin(formData);
      queryClient.invalidateQueries({ queryKey: ['umkm'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('UMKM berhasil ditambahkan!');
      navigate('/admin/umkm');
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Gagal menambahkan UMKM'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <LoadingOverlay isLoading={isLoading} message="Memproses UMKM..." />
      <AdminPageHeader
        title="Tambah UMKM"
        description="Tambahkan UMKM baru ke dalam sistem"
      />
      <div className="rounded-2xl border border-site-line bg-white p-5 md:p-6">
        <UmkmForm
          mode="create"
          initialData={initialData}
          categories={kategori}
          isSubmitting={isLoading}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/umkm')}
        />
      </div>
    </div>
  );
}
