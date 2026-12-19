import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/api/userApi';
import type { UpdateProfileInput } from '@/types';
import toast from 'react-hot-toast';
import { saveToken } from '@/utils/auth';
import { getErrorMessage } from '@/utils/getErrorMessage';

export function useLogin() {
  return useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      userApi.login(username, password),
    onSuccess: (data) => {
      saveToken(data.token);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Login gagal'));
    },
  });
}

export function useUserInfo() {
  return useQuery({
    queryKey: ['user', 'info'],
    queryFn: userApi.getInfo,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileInput) => userApi.updateProfile(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      toast.success(data.message || 'Profil berhasil diperbarui!');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'Gagal memperbarui profil'));
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return () => {
    userApi.logout();
    queryClient.clear();
    window.location.replace('/admin/login');
  };
}
