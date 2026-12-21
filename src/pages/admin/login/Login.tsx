import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { ADMIN_INPUT_CLASS, ADMIN_LABEL_CLASS } from '@/components/admin/styles';
import ProtectLogin from '@/components/guards/ProtectLogin';
import { useLogin } from '@/hooks/useAuth';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function Login() {
  usePageMeta('Masuk Admin');
  const [formData, setFormData] = useState({ username: '', password: '' });
  const navigate = useNavigate();
  const login = useLogin();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    login.mutate(formData, {
      onSuccess: () => {
        navigate('/admin/dashboard', { replace: true });
      },
    });
  };

  return (
    <ProtectLogin>
      <div className="admin-shell relative flex min-h-screen items-center justify-center overflow-hidden bg-site-navy px-4 py-10 font-site text-site-ink">
        <img
          src="/images/manukan.jpg"
          alt=""
          width={1600}
          height={1200}
          fetchPriority="high"
          decoding="async"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-site-navy/75" aria-hidden="true" />

        <main
          id="admin-main-content"
          tabIndex={-1}
          className="relative z-10 w-full max-w-md rounded-3xl border border-white/60 bg-white/95 p-8 shadow-[0_30px_80px_-40px_--alpha(var(--color-site-navy)/80%)] outline-none backdrop-blur-sm md:p-10"
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <h1 className="mb-2 text-2xl leading-tight font-extrabold tracking-[-0.02em] text-site-navy">
              Admin Login
            </h1>
            <p className="text-sm leading-relaxed text-site-slate">
              Masuk ke panel admin UMKM Manukan Wetan
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className={ADMIN_LABEL_CLASS}>
                Username
              </label>
              <input
                type="text"
                id="username"
                value={formData.username}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, username: event.target.value }))
                }
                className={ADMIN_INPUT_CLASS}
                placeholder="Masukkan username"
                autoComplete="username"
                required
                disabled={login.isPending}
              />
            </div>
            <div>
              <label htmlFor="password" className={ADMIN_LABEL_CLASS}>
                Password
              </label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, password: event.target.value }))
                }
                className={ADMIN_INPUT_CLASS}
                placeholder="Masukkan password"
                autoComplete="current-password"
                required
                disabled={login.isPending}
              />
            </div>
            <button
              type="submit"
              disabled={login.isPending}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-site-blue-500 px-6 text-sm font-bold text-white shadow-[0_14px_26px_-18px_--alpha(var(--color-site-blue-500)/90%)] transition-[filter,transform] duration-200 hover:brightness-[0.92] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {login.isPending && (
                <LoaderCircle
                  className="h-4 w-4 animate-spin motion-reduce:[animation-duration:2.4s]"
                  aria-hidden="true"
                />
              )}
              {login.isPending ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-site-muted">
              © {new Date().getFullYear()} UMKM Manukan Wetan.
            </p>
          </div>
        </main>
      </div>
    </ProtectLogin>
  );
}
