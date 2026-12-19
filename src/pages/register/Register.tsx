import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import useNavigation from '@/hooks/useNavigation';
import toast from 'react-hot-toast';
import MapPicker from '@/components/MapPicker';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import ImageUpload from '@/components/ui/ImageUpload';
import StepIndicator from '@/components/ui/StepIndicator';
import useMultiStep from '@/hooks/useMultiStep';
import { useCategories, useUmkmPreview } from '@/hooks/useUmkm';
import { umkmApi } from '@/api/umkmApi';
import { WA_ADMIN_NUMBER, UMKM_FORM_STEPS } from '@/constants';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { buildUmkmCreateFormData } from '@/utils/umkmForm';
import { formatRupiah } from '@/utils/formatRupiah';
import { useQueryClient } from '@tanstack/react-query';

export default function Register() {
  const { goToUmkmDetail, goToUmkm } = useNavigation();
  const queryClient = useQueryClient();
  const { data: kategori = [] } = useCategories();
  const { data: umkmPreview = [] } = useUmkmPreview();
  const { step, next, prev, isFirst, isLast } = useMultiStep(3);

  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [umkmName, setUmkmName] = useState('');
  const [waUrl, setWaUrl] = useState('');
  const [umkmData, setUmkmData] = useState({
    foto: null as File | null,
    nama: '',
    telp: '',
    deskripsi: '',
    kategori: '',
    alamat: '',
    latitude: -7.2591052,
    longitude: 112.6764528,
    produk: [{ nama: '', deskripsi: '', harga: '', foto: null as File | null }],
  });

  const handleProdukChange = (idx: number, field: string, value: string | File | null) => {
    setUmkmData((prev) => {
      const produk = [...prev.produk];
      produk[idx] = { ...produk[idx], [field]: value };
      return { ...prev, produk };
    });
  };
  const addProduk = () =>
    setUmkmData((prev) => ({
      ...prev,
      produk: [...prev.produk, { nama: '', deskripsi: '', harga: '', foto: null }],
    }));
  const removeProduk = (idx: number) =>
    setUmkmData((prev) => ({ ...prev, produk: prev.produk.filter((_, i) => i !== idx) }));

  const canNext = (): boolean => {
    if (step === 1) {
      return Boolean(
        umkmData.foto &&
          umkmData.nama.trim() &&
          umkmData.telp.trim() &&
          umkmData.deskripsi.trim() &&
          umkmData.kategori,
      );
    }
    if (step === 2) return Boolean(umkmData.alamat.trim());
    if (step === 3) {
      return (
        umkmData.produk.length > 0 &&
        umkmData.produk.every((p) => p.nama.trim() && p.harga.trim())
      );
    }
    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canNext() || isLoading) return;
    setIsLoading(true);

    try {
      const formData = buildUmkmCreateFormData(umkmData);
      const umkm = await umkmApi.register(formData);

      queryClient.invalidateQueries({ queryKey: ['umkm'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });

      toast.success('Registrasi UMKM berhasil!');
      const pesan = `Permisi saya dari umkm ${umkm.name} telah melakukan registrasi online. id saya ${umkm.id} mohon untuk ditinjau. Saya tunggu kabarnya, terima kasih`;
      setWaUrl(`https://wa.me/${WA_ADMIN_NUMBER}?text=${encodeURIComponent(pesan)}`);
      setUmkmName(umkm.name);
      setShowSuccessModal(true);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Gagal mendaftarkan UMKM'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-10 px-5 md:px-0 md:py-[3%] md:px-[6%]">
      <LoadingOverlay isLoading={isLoading} message="Memproses Pendaftaran UMKM..." />
      {showSuccessModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Registrasi berhasil"
        >
          <div className="bg-white rounded-lg flex flex-col items-center px-8 py-10 shadow-lg max-w-[90vw]">
            <div className="text-5xl mb-4" aria-hidden="true">
              🎉
            </div>
            <span className="text-xl font-bold text-primary mb-2">Hooray!</span>
            <span className="text-lg font-semibold text-gray-700 text-center mb-6">
              Sukses mendaftarkan UMKM <span className="text-primary">{umkmName}</span>, UMKM sedang
              ditinjau mohon dicek secara berkala.
            </span>
            <div className="flex flex-col md:flex-row gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 rounded-full bg-green-600 text-white font-semibold text-base md:text-lg hover:bg-green-700 transition text-center"
              >
                Hubungi Admin via WhatsApp
              </a>
              <button
                type="button"
                className="px-8 py-2 rounded-full bg-primary text-white font-semibold text-base md:text-lg hover:bg-primary/90 transition"
                onClick={() => goToUmkm()}
              >
                Lihat UMKM
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col">
        <Navbar color="black" />
        <div className="flex flex-row gap-8 mt-15 md:mt-20">
          <div className="w-full md:w-[70%]">
            <h1 className="text-2xl text-center font-bold mb-2">Registrasi UMKM</h1>
            <p className="mb-6 text-center md:text-md text-sm">
              Isi form di bawah ini untuk mendaftarkan UMKM anda
            </p>
            <StepIndicator steps={UMKM_FORM_STEPS} currentStep={step} />
            <form onSubmit={handleSubmit}>
              {step === 1 && (
                <div className="flex flex-col gap-4">
                  <ImageUpload
                    value={umkmData.foto}
                    onChange={(file) => setUmkmData((d) => ({ ...d, foto: file }))}
                    label="Foto UMKM"
                  />
                  <label className="block mt-2 md:mt-5">
                    <span className="font-semibold text-lg">Nama UMKM</span>
                    <input
                      type="text"
                      placeholder="Nama UMKM anda"
                      className="focus:border-primary input mt-2 outline-none border rounded-lg px-4 py-2 w-full mt-1"
                      value={umkmData.nama}
                      onChange={(e) => setUmkmData((d) => ({ ...d, nama: e.target.value }))}
                      maxLength={100}
                      required
                    />
                    <p className="mt-2 text-sm">Contoh. Bakso Urat Mantap</p>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-lg">Nomor Telepon</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="No telepon bisnis UMKM anda"
                      className="input mt-2 focus:border-primary outline-none border rounded-lg px-4 py-2 w-full mt-1"
                      value={umkmData.telp}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        setUmkmData((d) => ({ ...d, telp: value }));
                      }}
                      maxLength={20}
                      required
                    />
                    <p className="mt-2 text-sm">Contoh. 085156203867</p>
                  </label>
                  <label className="flex flex-col w-full">
                    <span className="font-semibold text-lg">Deskripsi Singkat</span>
                    <textarea
                      placeholder="Contoh. Berdiri Sejak 1990, Bakso Urat Mantap tetap konsisten menyediakan rasa yang nikmat."
                      className="textarea textarea-bordered w-full mt-1 h-40 border outline-none focus:border-primary rounded-md p-4 resize-none"
                      value={umkmData.deskripsi}
                      onChange={(e) => setUmkmData((d) => ({ ...d, deskripsi: e.target.value }))}
                      maxLength={191}
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-lg">Kategori</span>
                    <select
                      className="select border focus:border-primary p-2 rounded-md w-full mt-1"
                      value={umkmData.kategori}
                      onChange={(e) => setUmkmData((d) => ({ ...d, kategori: e.target.value }))}
                      required
                    >
                      <option value="">Pilih Kategori</option>
                      {kategori.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              {step === 2 && (
                <div className="flex flex-col gap-4">
                  <label className="block flex flex-col gap-1">
                    <span className="font-semibold text-lg">Alamat UMKM</span>
                    <input
                      placeholder="Alamat bisnis anda"
                      className="border px-4 py-2 rounded-md focus:border-primary mt-1"
                      value={umkmData.alamat}
                      onChange={(e) => setUmkmData((d) => ({ ...d, alamat: e.target.value }))}
                      maxLength={191}
                      required
                    />
                    <p>Contoh. Jl Bibis Tama No. 10</p>
                  </label>
                  <MapPicker
                    onLocationSelect={(lat, lng) =>
                      setUmkmData((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                    }
                    initialLat={umkmData.latitude}
                    initialLng={umkmData.longitude}
                  />
                </div>
              )}
              {step === 3 && (
                <div className="flex flex-col gap-4">
                  <span className="font-semibold text-lg">Produk UMKM</span>
                  {umkmData.produk.map((p, idx) => (
                    <div
                      key={idx}
                      className="relative flex flex-col md:flex-row items-center md:items-center gap-4 border-b pb-6 mb-2 w-full"
                    >
                      <div className="relative w-full md:w-auto">
                        <ImageUpload
                          value={p.foto}
                          onChange={(file) => handleProdukChange(idx, 'foto', file)}
                          placeholder="Foto Produk"
                          className="w-full md:w-60 h-50 md:h-40"
                        />
                      </div>
                      <div className="flex flex-col gap-2 w-full">
                        <input
                          type="text"
                          placeholder="Nama Produk"
                          className="input outline-none font-semibold text-2xl w-full"
                          value={p.nama}
                          onChange={(e) => handleProdukChange(idx, 'nama', e.target.value)}
                          maxLength={100}
                          required
                        />
                        <input
                          type="text"
                          placeholder="Deskripsi Produk"
                          className="input outline-none w-full mb-5"
                          value={p.deskripsi}
                          onChange={(e) => handleProdukChange(idx, 'deskripsi', e.target.value)}
                          maxLength={191}
                        />
                        <div className="flex items-center w-full">
                          <span className="mr-2 font-semibold text-gray-600">Rp</span>
                          <input
                            type="number"
                            placeholder="Harga"
                            className="input outline-none w-full"
                            value={p.harga}
                            onChange={(e) => handleProdukChange(idx, 'harga', e.target.value)}
                            min={1}
                            step="0.01"
                            required
                          />
                        </div>
                      </div>
                      {umkmData.produk.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeProduk(idx)}
                          className="self-end cursor-pointer text-red-500 hover:pr-2 transition-all w-fit text-sm font-medium z-10 py-1 rounded-md"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addProduk}
                    className="text-primary rounded-full hover:pl-2 transition-all w-fit cursor-pointer"
                  >
                    Tambah Produk →
                  </button>
                </div>
              )}
              <div className="flex gap-4 mt-8">
                {!isFirst && (
                  <button
                    type="button"
                    onClick={prev}
                    className="px-5 py-2 rounded-full bg-primary/10 border text-primary cursor-pointer border-primary"
                  >
                    Kembali
                  </button>
                )}
                {!isLast && (
                  <button
                    type="button"
                    onClick={() => canNext() && next()}
                    disabled={!canNext()}
                    className="px-10 py-2 rounded-full cursor-pointer bg-primary text-white disabled:bg-primary/70"
                  >
                    Lanjut
                  </button>
                )}
                {isLast && (
                  <button
                    type="submit"
                    disabled={!canNext() || isLoading}
                    className="px-10 py-2 rounded-full bg-primary cursor-pointer text-white disabled:bg-primary/70"
                  >
                    {isLoading ? 'Memproses...' : 'Daftar'}
                  </button>
                )}
              </div>
            </form>
          </div>
          <div className="hidden md:block md:w-[30%]">
            <h1 className="font-bold text-2xl">UMKM Terdaftar</h1>
            <div className="mt-5 grid grid-cols-1 gap-5">
              {umkmPreview.slice(0, 2).map((umkm) => (
                <div key={umkm.id} className="flex flex-col gap-2 mb-3 md:mb-0 bg-white rounded-md">
                  <div className="relative">
                    {umkm.image ? (
                      <img
                        src={umkm.image}
                        alt={umkm.name}
                        className="w-full h-60 object-cover rounded-md"
                      />
                    ) : (
                      <div className="w-full h-60 rounded-md bg-gray-100" />
                    )}
                    <div className="absolute top-3 left-3 justify-center bg-primary w-fit px-4 text-white border border-primary text-sm py-1 rounded-full">
                      <p>{umkm.category}</p>
                    </div>
                  </div>
                  <h1 className="font-bold text-lg line-clamp-1">{umkm.name}</h1>
                  <p className="line-clamp-2 text-sm">{umkm.description}</p>
                  <div>
                    <div className="my-4">
                      <div className="flex flex-row gap-2 items-center">
                        <img src="/icons/location.svg" alt="location" className="w-4 h-4" />
                        <p className="text-sm line-clamp-1">{umkm.address}</p>
                      </div>
                      <div className="flex flex-row gap-2 mt-3 items-center">
                        <img src="/icons/product.svg" alt="product" className="w-4 h-4" />
                        <p className="text-sm">{umkm.productCount} Produk</p>
                      </div>
                    </div>
                    <div className="mt-5 flex flex-row items-center justify-between">
                      <div className="flex flex-col items-start">
                        <p className="text-sm">{umkm.lowestPrice !== null ? 'Mulai dari' : 'Harga'}</p>
                        <p className="text-lg font-bold">
                          {umkm.lowestPrice !== null
                            ? formatRupiah(umkm.lowestPrice)
                            : 'Belum ada produk'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToUmkmDetail(umkm.id)}
                        className="cursor-pointer hover:bg-primary/80 transition-all flex px-5 py-1 font-normal text-white rounded-full justify-center bg-primary items-center w-fit"
                      >
                        <p>Lihat</p>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="w-fit flex flex-row w-full mt-5 justify-center">
              <button
                type="button"
                onClick={goToUmkm}
                className="border cursor-pointer hover:scale-105 transition-all py-2 px-5 rounded-full"
              >
                <p>Lihat Selengkapnya...</p>
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}
