import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Store,
  X,
} from 'lucide-react';
import Modal from '@/components/admin/Modal';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
} from '@/components/admin/styles';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useLogout, useUpdateProfile, useUserInfo } from '@/hooks/useAuth';

const SETTINGS_PATH = '/admin/pengaturan';

const MENU_ITEMS: ReadonlyArray<{
  path: string;
  name: string;
  Icon: typeof LayoutDashboard;
  isSettings?: boolean;
}> = [
  { path: '/admin/dashboard', name: 'Dashboard', Icon: LayoutDashboard },
  { path: '/admin/berita', name: 'Berita', Icon: Newspaper },
  { path: '/admin/umkm', name: 'UMKM', Icon: Store },
  { path: SETTINGS_PATH, name: 'Pengaturan', Icon: Settings, isSettings: true },
];

const INITIAL_USER_DATA = {
  telp: '',
  email: '',
  instagram: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const { data: userInfo } = useUserInfo();
  const updateProfile = useUpdateProfile();

  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [userData, setUserData] = useState(INITIAL_USER_DATA);

  const sidebarRef = useRef<HTMLElement>(null);
  const closeMenuRef = useRef<HTMLButtonElement>(null);
  const firstSettingsInputRef = useRef<HTMLInputElement>(null);

  useFocusTrap(sidebarRef, {
    active: isOpen,
    onEscape: () => setIsOpen(false),
    initialFocusRef: closeMenuRef,
  });

  useEffect(() => {
    if (showSettingsModal && userInfo) {
      setUserData((prev) => ({
        ...prev,
        telp: userInfo.telp || '',
        email: userInfo.email || '',
        instagram: userInfo.instagram || '',
      }));
    }
  }, [showSettingsModal, userInfo]);

  const closeSettingsModal = () => {
    setShowSettingsModal(false);
    setUserData((prev) => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }));
  };

  const handleUpdateProfile = () => {
    if (userData.newPassword && userData.newPassword !== userData.confirmPassword) {
      toast.error('Password baru dan konfirmasi password tidak cocok!');
      return;
    }
    if (userData.newPassword && !userData.currentPassword) {
      toast.error('Password saat ini harus diisi untuk mengubah password!');
      return;
    }
    if (userData.newPassword && userData.newPassword.length < 5) {
      toast.error('Password baru minimal 5 karakter!');
      return;
    }

    const data: Record<string, string> = {
      telp: userData.telp.trim(),
      email: userData.email.trim(),
      instagram: userData.instagram.trim(),
    };
    if (userData.currentPassword) data.currentPassword = userData.currentPassword;
    if (userData.newPassword) data.newPassword = userData.newPassword;

    updateProfile.mutate(data, {
      onSuccess: () => {
        closeSettingsModal();
      },
    });
  };

  const handleMenuClick = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  const isRouteActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <>
      <Modal
        open={showSettingsModal}
        onClose={closeSettingsModal}
        title="Pengaturan Profil"
        size="md"
        initialFocusRef={firstSettingsInputRef}
        showCloseButton
        closeLabel="Tutup pengaturan profil"
      >
        <p className="mb-5 text-sm leading-relaxed text-site-slate">
          Perbarui informasi profil Anda
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleUpdateProfile();
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="settings-telp" className={ADMIN_LABEL_CLASS}>
              Nomor Telepon
            </label>
            <input
              ref={firstSettingsInputRef}
              id="settings-telp"
              type="tel"
              autoComplete="tel"
              value={userData.telp}
              onChange={(event) =>
                setUserData((prev) => ({ ...prev, telp: event.target.value }))
              }
              className={ADMIN_INPUT_CLASS}
              placeholder="Masukkan nomor telepon"
              maxLength={30}
            />
          </div>
          <div>
            <label htmlFor="settings-email" className={ADMIN_LABEL_CLASS}>
              Email
            </label>
            <input
              id="settings-email"
              type="email"
              autoComplete="email"
              value={userData.email}
              onChange={(event) =>
                setUserData((prev) => ({ ...prev, email: event.target.value }))
              }
              className={ADMIN_INPUT_CLASS}
              placeholder="Masukkan email"
              maxLength={191}
            />
          </div>
          <div>
            <label htmlFor="settings-instagram" className={ADMIN_LABEL_CLASS}>
              Instagram
            </label>
            <input
              id="settings-instagram"
              type="text"
              autoComplete="off"
              value={userData.instagram}
              onChange={(event) =>
                setUserData((prev) => ({ ...prev, instagram: event.target.value }))
              }
              className={ADMIN_INPUT_CLASS}
              placeholder="Masukkan username Instagram"
              maxLength={100}
            />
          </div>
          <div className="border-t border-site-line pt-4">
            <h3 className="mb-3 text-sm font-bold text-site-ink">Ubah Password</h3>
            <div className="space-y-3">
              <div>
                <label htmlFor="settings-current-password" className={ADMIN_LABEL_CLASS}>
                  Password Saat Ini
                </label>
                <input
                  id="settings-current-password"
                  type="password"
                  autoComplete="current-password"
                  value={userData.currentPassword}
                  onChange={(event) =>
                    setUserData((prev) => ({
                      ...prev,
                      currentPassword: event.target.value,
                    }))
                  }
                  className={ADMIN_INPUT_CLASS}
                  placeholder="Masukkan password saat ini"
                />
              </div>
              <div>
                <label htmlFor="settings-new-password" className={ADMIN_LABEL_CLASS}>
                  Password Baru
                </label>
                <input
                  id="settings-new-password"
                  type="password"
                  autoComplete="new-password"
                  value={userData.newPassword}
                  onChange={(event) =>
                    setUserData((prev) => ({ ...prev, newPassword: event.target.value }))
                  }
                  className={ADMIN_INPUT_CLASS}
                  placeholder="Masukkan password baru"
                />
              </div>
              <div>
                <label htmlFor="settings-confirm-password" className={ADMIN_LABEL_CLASS}>
                  Konfirmasi Password Baru
                </label>
                <input
                  id="settings-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={userData.confirmPassword}
                  onChange={(event) =>
                    setUserData((prev) => ({
                      ...prev,
                      confirmPassword: event.target.value,
                    }))
                  }
                  className={ADMIN_INPUT_CLASS}
                  placeholder="Konfirmasi password baru"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-2 pt-4">
            <button type="button" onClick={closeSettingsModal} className={ADMIN_BTN_SECONDARY_CLASS}>
              Batal
            </button>
            <button
              type="submit"
              disabled={updateProfile.isPending}
              className={ADMIN_BTN_PRIMARY_CLASS}
            >
              {updateProfile.isPending ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={() => {
          setShowLogoutModal(false);
          logout();
        }}
        title="Konfirmasi Logout"
        message="Apakah Anda yakin ingin keluar dari admin panel?"
        confirmText="Logout"
        variant="danger"
      />

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="fixed top-4 left-4 z-50 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-site-line bg-white text-site-navy shadow-[0_14px_30px_-20px_--alpha(var(--color-site-navy)/55%)] md:hidden"
        aria-label={isOpen ? 'Tutup menu admin' : 'Buka menu admin'}
        aria-expanded={isOpen}
        aria-controls="admin-sidebar"
      >
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-site-navy/50 md:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        ref={sidebarRef}
        id="admin-sidebar"
        className={`fixed top-0 left-0 z-50 flex h-full w-64 shrink-0 flex-col border-r border-site-line bg-white shadow-[0_20px_50px_-36px_--alpha(var(--color-site-navy)/45%)] transition-[transform,visibility] duration-300 ease-out md:visible md:translate-x-0 ${
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
        aria-label="Navigasi admin"
      >
        <div className="flex items-start justify-between gap-3 border-b border-site-line p-6">
          <div>
            <div className="text-xl leading-tight font-extrabold tracking-[-0.02em] text-site-blue-600">
              Admin Panel
            </div>
            <p className="mt-1 text-sm text-site-slate">UMKM Manukan Wetan</p>
          </div>
          <button
            ref={closeMenuRef}
            type="button"
            onClick={() => setIsOpen(false)}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-site-line bg-white text-site-slate transition-colors hover:bg-site-blue-50 hover:text-site-blue-600 md:hidden"
            aria-label="Tutup menu admin"
          >
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-6 flex-1 overflow-y-auto" aria-label="Menu utama admin">
          <ul className="space-y-2 px-4">
            {MENU_ITEMS.map((item) => {
              const { Icon } = item;
              if (item.isSettings) {
                return (
                  <li key={item.path}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        setShowSettingsModal(true);
                      }}
                      className="flex w-full cursor-pointer items-center rounded-xl px-4 py-3 text-sm font-semibold text-site-ink transition-colors hover:bg-site-blue-50 hover:text-site-blue-600"
                    >
                      <Icon className="mr-3 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span>{item.name}</span>
                    </button>
                  </li>
                );
              }

              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={() => handleMenuClick(item.path)}
                    className={() =>
                      `flex w-full items-center rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                        isRouteActive(item.path)
                          ? 'bg-site-blue-100 text-site-blue-700'
                          : 'text-site-ink hover:bg-site-blue-50 hover:text-site-blue-600'
                      }`
                    }
                  >
                    <Icon className="mr-3 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span>{item.name}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-site-line p-4">
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="flex w-full cursor-pointer items-center rounded-xl px-4 py-3 text-sm font-semibold text-site-red-strong transition-colors hover:bg-site-red-soft"
          >
            <LogOut className="mr-3 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
