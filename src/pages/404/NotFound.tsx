import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="site-page">
      <Navbar />
      <main className="site-container flex flex-1 justify-center items-center py-20">
        <div className="flex flex-col gap-2 items-center text-center">
          <h1 className="font-bold text-4xl text-primary">404</h1>
          <p className="font-medium text-lg">Halaman tidak ditemukan</p>
          <button
            onClick={() => navigate('/', { replace: true })}
            className="cursor-pointer hover:bg-primary/90 transition-all bg-primary text-white px-4 py-2 rounded-full mt-2"
          >
            <p>Kembali ke Beranda</p>
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
