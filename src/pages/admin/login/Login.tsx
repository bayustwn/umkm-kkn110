import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  MapPin,
  User,
} from 'lucide-react';
import { ADMIN_LABEL_CLASS } from '@/components/admin/styles';
import { SITE_BUTTON_PRIMARY_CLASS } from '@/components/site/styles';
import ProtectLogin from '@/components/guards/ProtectLogin';
import { useLogin } from '@/hooks/useAuth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DEFAULT_ADMIN_CREDENTIALS } from './credentials';

const LOGIN_INPUT_BASE_CLASS =
  'h-12 w-full rounded-2xl border border-site-line-strong bg-white pl-12 text-sm leading-[1.5] text-site-navy transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-site-muted-light hover:border-site-line-hover focus:border-site-blue-500 focus:ring-4 focus:ring-site-blue-500/15 disabled:cursor-not-allowed disabled:opacity-60';
const LOGIN_INPUT_CLASS = `${LOGIN_INPUT_BASE_CLASS} pr-4`;
const LOGIN_PASSWORD_INPUT_CLASS = `${LOGIN_INPUT_BASE_CLASS} pr-12`;
const INPUT_ICON_CLASS =
  'pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-site-icon';
const PASSWORD_TOGGLE_CLASS =
  'absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-site-icon transition-colors hover:bg-site-blue-50 hover:text-site-blue-600 [&_svg]:h-[18px] [&_svg]:w-[18px]';

function createInitialFormData(): { username: string; password: string } {
  return { ...DEFAULT_ADMIN_CREDENTIALS };
}

export default function Login() {
  usePageMeta('Masuk Admin');
  const [formData, setFormData] = useState(createInitialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const login = useLogin();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate(formData, {
      onSuccess: () => {
        navigate('/admin/dashboard', { replace: true });
      },
    });
  };

  return (
    <ProtectLogin>
      <main
        id="admin-main-content"
        tabIndex={-1}
        className="admin-shell grid min-h-screen w-full overflow-x-clip bg-site-surface-soft font-site text-site-ink outline-none lg:grid-cols-[1.02fr_0.98fr]"
      >
        <section className="relative hidden overflow-hidden bg-site-navy text-white lg:flex lg:flex-col">
          <img
            src="/images/manukan.jpg"
            alt=""
            width={1600}
            height={1200}
            fetchPriority="high"
            decoding="async"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[center_58%]"
          />
          <div
            className="absolute inset-0 bg-[linear-gradient(180deg,--alpha(var(--color-site-navy-deepest)/90%)_0%,--alpha(var(--color-site-navy)/52%)_38%,--alpha(var(--color-site-navy-deepest)/92%)_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex min-h-screen flex-col p-12 xl:p-16">
            <img
              src="/icons/logo.svg"
              alt="UMKM Manukan Wetan"
              width={112}
              height={42}
              className="h-11 w-auto self-start"
            />

            <div className="mt-auto max-w-[560px] pt-16">
              <span className="block h-1 w-12 rounded-full bg-site-gold" aria-hidden="true" />
              <h2 className="mt-7 text-[44px] leading-[1.08] font-extrabold tracking-[-0.035em] text-white xl:text-[52px]">
                Kelola data UMKM dan berita warga.
              </h2>
              <p className="mt-5 max-w-[460px] text-[15.5px] leading-[1.75] text-white/72">
                Perbarui profil usaha, produk, dan berita Kelurahan Manukan Wetan dalam satu
                tempat.
              </p>
            </div>

            <div className="mt-14 flex items-center gap-2.5 text-[12.5px] leading-[1.5] font-semibold text-white/65">
              <MapPin className="h-4 w-4 shrink-0 text-site-gold" aria-hidden="true" />
              Manukan Wetan, Kecamatan Tandes, Surabaya
            </div>
          </div>
        </section>

        <section className="flex min-h-screen flex-col bg-site-surface-soft px-6 py-7 sm:px-10 sm:py-9 lg:px-14 xl:px-20">
          <img
            src="/icons/logo-black.svg"
            alt="UMKM Manukan Wetan"
            width={112}
            height={42}
            className="h-9 w-auto self-start lg:hidden"
          />

          <div className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-[400px]">
              <h1 className="text-[32px] leading-[1.1] font-extrabold tracking-[-0.03em] text-site-navy sm:text-[38px]">
                Masuk Admin
              </h1>
              <p className="mt-3 text-sm leading-[1.7] text-site-slate">
                Masuk untuk mengelola data UMKM dan berita Kelurahan Manukan Wetan.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label htmlFor="username" className={ADMIN_LABEL_CLASS}>
                    Username
                  </label>
                  <div className="relative">
                    <User className={INPUT_ICON_CLASS} aria-hidden="true" />
                    <input
                      type="text"
                      id="username"
                      value={formData.username}
                      onChange={(event) =>
                        setFormData((current) => ({ ...current, username: event.target.value }))
                      }
                      className={LOGIN_INPUT_CLASS}
                      placeholder="Masukkan username"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      disabled={login.isPending}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className={ADMIN_LABEL_CLASS}>
                    Password
                  </label>
                  <div className="relative">
                    <Lock className={INPUT_ICON_CLASS} aria-hidden="true" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      value={formData.password}
                      onChange={(event) =>
                        setFormData((current) => ({ ...current, password: event.target.value }))
                      }
                      className={LOGIN_PASSWORD_INPUT_CLASS}
                      placeholder="Masukkan password"
                      autoComplete="current-password"
                      required
                      disabled={login.isPending}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className={PASSWORD_TOGGLE_CLASS}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={login.isPending}
                  className={`${SITE_BUTTON_PRIMARY_CLASS} h-12 w-full text-sm shadow-[0_18px_32px_-20px_--alpha(var(--color-site-blue-500)/95%)] disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {login.isPending && (
                    <LoaderCircle
                      className="animate-spin motion-reduce:[animation-duration:2.4s]"
                      aria-hidden="true"
                    />
                  )}
                  {login.isPending ? 'Memproses...' : 'Masuk'}
                  {!login.isPending && <ArrowRight aria-hidden="true" />}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </ProtectLogin>
  );
}
