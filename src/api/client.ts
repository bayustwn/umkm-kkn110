import axios from 'axios';
import { getToken, removeToken } from '@/utils/auth';

const baseURL = import.meta.env.VITE_BASE_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');

if (!import.meta.env.VITE_BASE_URL && !import.meta.env.DEV) {
  console.error('VITE_BASE_URL belum diatur. Request API akan dikirim ke origin yang sama.');
}

const apiClient = axios.create({
  baseURL: baseURL || undefined,
});

// Automatically attach auth token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Handle token expiration globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url ?? '';
    const isLoginRequest = url.includes('/user/login');
    const hasAuthHeader = Boolean(error.config?.headers?.Authorization);
    const isAdminPath = window.location.pathname.startsWith('/admin');

    // Hanya tangani sesi admin; jangan redirect halaman publik karena 401 acak.
    if (status === 401 && !isLoginRequest && (hasAuthHeader || isAdminPath)) {
      removeToken();
      if (window.location.pathname !== '/admin/login') {
        window.location.replace('/admin/login');
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
