import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { newsApi } from '@/api/newsApi';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/utils/getErrorMessage';

function invalidateNewsData(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ['news'] });
  queryClient.invalidateQueries({ queryKey: ['dashboard'] });
}

export function useNews() {
  return useQuery({
    queryKey: ['news'],
    queryFn: newsApi.getAll,
  });
}

export function useNewsById(id: string | undefined) {
  return useQuery({
    queryKey: ['news', id],
    queryFn: () => newsApi.getById(id!),
    enabled: !!id,
    retry: false,
  });
}

export function useOtherNews(id: string | undefined) {
  return useQuery({
    queryKey: ['news', 'other', id],
    queryFn: () => newsApi.getOther(id!),
    enabled: !!id,
    retry: false,
  });
}

export function useCreateNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => newsApi.create(formData),
    onSuccess: () => {
      invalidateNewsData(queryClient);
      toast.success('Berita berhasil ditambahkan!');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal menambahkan berita'));
    },
  });
}

export function useUpdateNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      newsApi.update(id, formData),
    onSuccess: () => {
      invalidateNewsData(queryClient);
      toast.success('Berita berhasil diperbarui!');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal memperbarui berita'));
    },
  });
}

export function useDeleteNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => newsApi.delete(id),
    onSuccess: () => {
      invalidateNewsData(queryClient);
      toast.success('Berita berhasil dihapus');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal menghapus berita'));
    },
  });
}
