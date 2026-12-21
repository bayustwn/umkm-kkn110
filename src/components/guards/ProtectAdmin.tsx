import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LoaderCircle } from 'lucide-react';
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
      <div
        className="admin-shell flex min-h-screen items-center justify-center bg-site-surface p-6"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3 rounded-2xl border border-site-line bg-white px-5 py-4 shadow-[0_24px_54px_-36px_--alpha(var(--color-site-navy)/45%)]">
          <LoaderCircle
            className="h-5 w-5 shrink-0 animate-spin text-site-blue-500 motion-reduce:[animation-duration:2.4s]"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-site-slate">
            Mengalihkan ke halaman login...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
