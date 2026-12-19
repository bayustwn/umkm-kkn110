import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { umkmApi } from '@/api/umkmApi';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/utils/getErrorMessage';

function invalidateUmkmData(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ['umkm'] });
  queryClient.invalidateQueries({ queryKey: ['dashboard'] });
}

export function useUmkm() {
  return useQuery({
    queryKey: ['umkm'],
    queryFn: umkmApi.getAll,
  });
}

export function useUmkmAdmin() {
  return useQuery({
    queryKey: ['umkm', 'admin'],
    queryFn: umkmApi.getAllAdmin,
  });
}

export function useUmkmById(id: string | undefined) {
  return useQuery({
    queryKey: ['umkm', id],
    queryFn: () => umkmApi.getById(id!),
    enabled: !!id,
    retry: false,
  });
}

export function useUmkmByIdAdmin(id: string | undefined) {
  return useQuery({
    queryKey: ['umkm', 'admin', id],
    queryFn: () => umkmApi.getByIdAdmin(id!),
    enabled: !!id,
    retry: false,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: umkmApi.getCategories,
  });
}

export function useUmkmPreview() {
  return useQuery({
    queryKey: ['umkm', 'preview'],
    queryFn: umkmApi.getPreview,
  });
}

export function useDeleteUmkm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => umkmApi.delete(id),
    onSuccess: () => {
      invalidateUmkmData(queryClient);
      toast.success('UMKM berhasil dihapus');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal menghapus UMKM'));
    },
  });
}

export function useApproveUmkm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => umkmApi.approve(id),
    onSuccess: () => {
      invalidateUmkmData(queryClient);
      toast.success('UMKM berhasil disetujui');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal menyetujui UMKM'));
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => umkmApi.createCategory(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Kategori berhasil ditambahkan');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal menambahkan kategori'));
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => umkmApi.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Kategori berhasil dihapus');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal menghapus kategori'));
    },
  });
}
