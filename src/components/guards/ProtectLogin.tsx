import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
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
          <p className="text-sm font-semibold text-site-slate">Mengalihkan ke dashboard...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
