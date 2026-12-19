import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getToken, isTokenValid, removeToken } from '@/utils/auth';

interface ProtectLoginProps {
  children: React.ReactNode;
}

export default function ProtectLogin({ children }: ProtectLoginProps) {
  const navigate = useNavigate();
  const token = getToken();
  const valid = isTokenValid(token);

  useEffect(() => {
    if (token && !valid) {
      removeToken();
    }
    if (valid) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [token, valid, navigate]);

  if (valid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Mengalihkan ke dashboard...</p>
      </div>
    );
  }

  return <>{children}</>;
}
