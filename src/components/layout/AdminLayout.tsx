import Sidebar from './Sidebar';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="admin-shell flex h-screen bg-site-surface font-site text-site-ink">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-site-navy focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <Sidebar />
      <main
        id="admin-main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 overflow-y-auto outline-none md:ml-64"
      >
        <div className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
