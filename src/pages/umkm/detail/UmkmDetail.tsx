import { useParams } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { useUmkmById } from '@/hooks/useUmkm';
import { FullPageLoader } from '@/components/skeletons';
import useNavigation from '@/hooks/useNavigation';
import { WA_ADMIN_NUMBER } from '@/constants';
import { formatRupiah } from '@/utils/formatRupiah';
import { normalizePhoneNumber } from '@/utils/phone';
import type { UmkmProduct } from '@/types';

export default function UmkmDetail() {
  const { id } = useParams();
  const { goToUmkm } = useNavigation();
  const { data: umkm, isLoading, isError } = useUmkmById(id);

  if (isLoading) return <FullPageLoader message="Memuat detail UMKM..." />;

  if (isError || !umkm) {
    return (
      <div className="site-page">
        <Navbar />
        <main className="site-container flex-1 py-10 md:py-[3%]">
          <div className="flex flex-col items-start gap-4 mt-12 md:mt-20">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              UMKM tidak ditemukan
            </h1>
            <p className="text-gray-600">
              UMKM yang Anda cari tidak tersedia, belum disetujui, atau telah dihapus.
            </p>
            <button
              type="button"
              onClick={goToUmkm}
              className="px-6 py-2 rounded-full bg-primary text-white font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
            >
              Kembali ke UMKM
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const waNumber = normalizePhoneNumber(umkm.phone, WA_ADMIN_NUMBER);

  const handleBeli = (productName: string) => {
    const pesan = `Permisi dengan umkm ${umkm.name}, saya ingin membeli ${productName}. Mohon bantuannya terima kasih`;
    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(pesan)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const handleHubungiUmkm = () => {
    const pesan = `Permisi saya apa benar ini dengan umkm ${umkm.name}?`;
    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(pesan)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const hasCoordinates = umkm.latitude !== null && umkm.longitude !== null;
  const mapQuery = hasCoordinates ? `${umkm.latitude},${umkm.longitude}` : umkm.address;

  return (
    <div className="site-page relative">
      <div className="absolute inset-x-0 top-0 h-screen">
        {umkm.image ? (
          <img
            src={umkm.image}
            alt={`Foto ${umkm.name}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gray-800" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black to-transparent" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col text-white">
        <Navbar theme="dark" transparent />
        <div className="site-container flex flex-1 flex-col justify-center py-10 md:py-[3%]">
          <div className="flex gap-3 md:gap-5 flex-col w-full md:w-[50%]">
            <div className="w-fit md:text-md text-sm bg-primary rounded-full px-5 font-semibold text-white py-1">
              <p>{umkm.category?.name ?? ''}</p>
            </div>
            <h1 className="font-bold text-2xl md:text-5xl">{umkm.name}</h1>
            <p className="md:max-w-[80%] md:text-lg text-sm">{umkm.description}</p>
            <div className="flex flex-col my-2 gap-2 md:gap-4">
              <div className="flex flex-col md:flex-row gap-2 md:gap-5">
                <div className="flex flex-row gap-2 items-center">
                  <img
                    src="/icons/location.svg"
                    alt="location"
                    className="w-4 h-4 md:w-5 md:h-5"
                  />
                  <p>{umkm.address}</p>
                </div>
                <div className="flex flex-row gap-2 items-center">
                  <img
                    src="/icons/product.svg"
                    alt="product"
                    className="w-4 h-4 md:w-5 md:h-5"
                  />
                  <p>{umkm.product?.length ?? 0} Produk</p>
                </div>
              </div>
              <div className="flex flex-row gap-1 items-center">
                <img src="/icons/phone.svg" alt="phone" className="w-5 h-5 md:w-6 md:h-6" />
                <p>{umkm.phone}</p>
              </div>
            </div>
            <button
              type="button"
              className="text-md font-medium mt-1 cursor-pointer w-fit hover:pl-1 pl-0 transition-all text-white md:text-primary"
              onClick={handleHubungiUmkm}
            >
              Hubungi UMKM →
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 bg-white">
        <div className="site-container py-10 md:py-[3%]">
          <div className="flex flex-col gap-5">
            <h1 className="font-bold text-2xl">Lokasi UMKM</h1>
            <iframe
              title={`Lokasi ${umkm.name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=20&output=embed`}
              className="w-full h-80 md:h-100 rounded-lg"
              loading="lazy"
            />
          </div>
          <div className="flex flex-col gap-5 mt-10">
            <h1 className="font-bold text-2xl">Produk UMKM</h1>
            {umkm.product && umkm.product.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-5">
                {umkm.product.map((product: UmkmProduct) => (
                  <div key={product.id} className="flex flex-col gap-2">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full object-cover h-40 md:h-50 rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-40 md:h-50 rounded-lg bg-gray-100" />
                    )}
                    <h1 className="font-bold md:text-xl">{product.name}</h1>
                    <p className="md:text-sm text-xs">{product.description}</p>
                    <div className="flex flex-row items-center mt-5 justify-between">
                      <div className="flex flex-col gap-1">
                        <p className="md:text-sm text-xs">Harga</p>
                        <p className="text-xs md:text-lg font-bold">
                          {formatRupiah(product.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="w-fit bg-primary md:text-md text-xs rounded-full md:px-6 px-5 font-semibold text-white py-1 md:py-2 cursor-pointer"
                        onClick={() => handleBeli(product.name)}
                      >
                        <p>Beli</p>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Belum ada produk untuk UMKM ini.</p>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
