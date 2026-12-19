import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getToken, isTokenExpired, isTokenValid, removeToken } from '@/utils/auth';

interface ProtectAdminProps {
  children: React.ReactNode;
}

export default function ProtectAdmin({ children }: ProtectAdminProps) {
  const navigate = useNavigate();
  const token = getToken();
  const valid = isTokenValid(token);
  const expired = isTokenExpired(token);

  useEffect(() => {
    if (!valid) {
      if (token) removeToken();
      if (expired) {
        toast.error('Sesi login telah berakhir, silakan login kembali.');
      }
      navigate('/admin/login', { replace: true });
    }
  }, [valid, token, expired, navigate]);

  if (!valid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Mengalihkan ke halaman login...</p>
      </div>
    );
  }

  return <>{children}</>;
}
