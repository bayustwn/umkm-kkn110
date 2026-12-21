import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CircleCheck,
  ClipboardList,
  MapPin,
  MessageCircle,
  Plus,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MapPicker from '@/components/MapPicker';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import ImageUpload from '@/components/ui/ImageUpload';
import PhoneInput from '@/components/ui/PhoneInput';
import PriceInput from '@/components/ui/PriceInput';
import StepIndicator from '@/components/ui/StepIndicator';
import useNavigation from '@/hooks/useNavigation';
import useMultiStep from '@/hooks/useMultiStep';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useCategories, useUmkmPreview } from '@/hooks/useUmkm';
import { umkmApi } from '@/api/umkmApi';
import { WA_ADMIN_NUMBER, UMKM_FORM_STEPS } from '@/constants';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { buildWhatsAppUrl, isValidPhoneNumber } from '@/utils/phone';
import { isValidPrice } from '@/utils/price';
import { buildUmkmCreateFormData } from '@/utils/umkmForm';
import type { UmkmFormProduct, UmkmFormValues } from '@/utils/umkmForm';
import { formatRupiah } from '@/utils/formatRupiah';
import type { UmkmListItem } from '@/types';

const REVEAL_OPTIONS = { selector: '[data-rg-reveal]' } as const;
const PREVIEW_LIMIT = 2;
const LONG_TEXT_LIMIT = 191;
const MAX_PRODUCTS = 20;

const EYEBROW_CLASS =
  "inline-flex items-center gap-2 text-[11.5px] leading-[1.4] font-extrabold uppercase tracking-[0.16em] text-site-blue-500 before:block before:h-0.5 before:w-[18px] before:shrink-0 before:rounded-sm before:bg-site-blue-400 before:content-['']";
const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-site-blue-500';
const FIELD_CLASS = 'flex min-w-0 flex-col gap-1.5';
const LABEL_CLASS = 'inline-flex items-center gap-1.5 text-[13px] leading-[1.4] font-bold text-site-navy';
const HINT_CLASS = 'text-xs leading-[1.5] text-site-slate';
const INPUT_CLASS =
  'w-full rounded-xl border border-[#d6e3f2] bg-[#fbfdff] px-3.5 py-[11px] text-sm leading-[1.45] text-site-navy transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-[#9fb0c3] hover:border-[#b9cde4] focus:border-site-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-site-blue-500/15';
const BTN_CLASS = `inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-5 text-[13.5px] leading-none font-bold transition-[transform,background-color,border-color,color,box-shadow] duration-200 max-[560px]:px-3.5 ${FOCUS_RING_CLASS} [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0`;
const BTN_PRIMARY_CLASS = `${BTN_CLASS} border-transparent bg-site-blue-500 text-white shadow-[0_14px_26px_-18px_rgba(54,116,181,0.9)] enabled:hover:-translate-y-px enabled:hover:bg-site-blue-600 enabled:active:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#a9c3e0] disabled:shadow-none max-[560px]:flex-1 max-[560px]:min-w-0`;
const BTN_GHOST_CLASS = `${BTN_CLASS} border-site-line bg-white text-site-ink hover:border-site-blue-400 hover:bg-site-blue-50 hover:text-site-blue-600`;
const MODAL_BTN_CLASS = `inline-flex h-[46px] items-center justify-center gap-2 rounded-full border px-[18px] text-[13.5px] leading-none font-bold transition-[transform,background-color,border-color,color] duration-200 ${FOCUS_RING_CLASS} [&_svg]:h-[17px] [&_svg]:w-[17px] [&_svg]:shrink-0`;

const STEP_META = [
  {
    hint: 'Profil usaha',
    title: 'Informasi UMKM',
    description:
      'Kenalkan usaha Anda dengan foto, nama, dan deskripsi singkat agar mudah dikenali warga.',
    requiredHint:
      'Lengkapi foto, nama, nomor telepon yang valid, deskripsi, dan kategori untuk melanjutkan.',
  },
  {
    hint: 'Alamat & peta',
    title: 'Alamat & Lokasi',
    description:
      'Tulis alamat lengkap dan tandai titik usaha Anda di peta agar pembeli mudah berkunjung.',
    requiredHint: 'Isi alamat UMKM untuk melanjutkan ke langkah produk.',
  },
  {
    hint: 'Daftar produk',
    title: 'Produk UMKM',
    description: 'Tambahkan produk andalan Anda. Minimal satu produk dengan nama dan harga.',
    requiredHint:
      'Isi nama dan harga setiap produk dengan benar untuk mengirim pendaftaran.',
  },
];

const REGISTER_STEPS = UMKM_FORM_STEPS.map((step, index) => ({
  ...step,
  ...STEP_META[index],
}));

function createEmptyProduct(): UmkmFormProduct {
  return { nama: '', deskripsi: '', harga: '', foto: null };
}

function createInitialUmkmData(): UmkmFormValues {
  return {
    foto: null,
    nama: '',
    telp: '',
    deskripsi: '',
    kategori: '',
    alamat: '',
    latitude: -7.2591052,
    longitude: 112.6764528,
    produk: [createEmptyProduct()],
  };
}

function isStepComplete(step: number, data: UmkmFormValues): boolean {
  const nama = data.nama.trim();
  const deskripsi = data.deskripsi.trim();
  const alamat = data.alamat.trim();

  switch (step) {
    case 1:
      return Boolean(
        data.foto &&
          nama.length > 0 &&
          nama.length <= 100 &&
          isValidPhoneNumber(data.telp) &&
          deskripsi.length > 0 &&
          deskripsi.length <= LONG_TEXT_LIMIT &&
          data.kategori.trim().length > 0 &&
          data.kategori.length <= 36,
      );
    case 2:
      return Boolean(
        alamat.length > 0 &&
          alamat.length <= LONG_TEXT_LIMIT &&
          Number.isFinite(data.latitude) &&
          data.latitude >= -90 &&
          data.latitude <= 90 &&
          Number.isFinite(data.longitude) &&
          data.longitude >= -180 &&
          data.longitude <= 180,
      );
    case 3:
      return (
        data.produk.length > 0 &&
        data.produk.length <= MAX_PRODUCTS &&
        data.produk.every(
          (product) =>
            product.nama.trim().length > 0 &&
            product.nama.trim().length <= 100 &&
            product.deskripsi.trim().length <= LONG_TEXT_LIMIT &&
            isValidPrice(product.harga),
        )
      );
    default:
      return false;
  }
}

function revealDelay(delayMs: number): CSSProperties {
  return { animationDelay: `${delayMs}ms` };
}

function waAdminUrl(message: string): string {
  return buildWhatsAppUrl(WA_ADMIN_NUMBER, message);
}

interface RegisterSuccessModalProps {
  umkmName: string;
  waUrl: string;
  onClose: () => void;
  onViewUmkm: () => void;
}

function RegisterSuccessModal({
  umkmName,
  waUrl,
  onClose,
  onViewUmkm,
}: RegisterSuccessModalProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-site-navy/50 p-5 backdrop-blur-sm motion-safe:animate-rg-fade-in"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-[min(100%,500px)] rounded-3xl bg-white px-7 pt-[30px] pb-[26px] text-center text-site-ink shadow-[0_36px_80px_-32px_rgba(11,37,69,0.55)] motion-safe:animate-rg-modal-in max-[560px]:px-5 max-[560px]:pt-[26px] max-[560px]:pb-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rg-success-title"
        aria-describedby="rg-success-desc"
      >
        <button
          type="button"
          className={`absolute top-3.5 right-3.5 inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border border-site-line bg-white text-site-slate transition-colors hover:border-site-blue-400 hover:bg-site-blue-50 hover:text-site-blue-600 ${FOCUS_RING_CLASS}`}
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <span
          className="mb-3 inline-flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#e7f7ee] text-site-green shadow-[0_0_0_8px_rgba(23,160,94,0.08)]"
          aria-hidden="true"
        >
          <CircleCheck className="h-7 w-7" />
        </span>
        <span className="block text-[11px] leading-[1.4] font-extrabold uppercase tracking-[0.14em] text-site-green">
          Pendaftaran Terkirim
        </span>
        <h2
          id="rg-success-title"
          className="mt-2 text-2xl leading-[1.25] font-extrabold tracking-[-0.02em] break-words text-site-navy max-[560px]:text-[21px]"
        >
          Terima kasih, {umkmName}!
        </h2>
        <p
          id="rg-success-desc"
          className="mt-2.5 text-[13.5px] leading-[1.7] text-site-slate [&_strong]:font-bold [&_strong]:text-site-ink"
        >
          Pendaftaran UMKM <strong>{umkmName}</strong> sudah kami terima dan sedang menunggu
          peninjauan admin. Anda akan dihubungi melalui WhatsApp setelah proses peninjauan selesai.
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${MODAL_BTN_CLASS} border-transparent bg-site-blue-500 text-white shadow-[0_16px_28px_-18px_rgba(54,116,181,0.9)] hover:-translate-y-px hover:bg-site-blue-600`}
          >
            <MessageCircle aria-hidden="true" />
            Hubungi Admin via WhatsApp
          </a>
          <button
            type="button"
            className={`${MODAL_BTN_CLASS} cursor-pointer border-site-line bg-white text-site-ink hover:border-site-blue-400 hover:bg-site-blue-50 hover:text-site-blue-600`}
            onClick={onViewUmkm}
          >
            <Store aria-hidden="true" />
            Lihat UMKM
          </button>
        </div>
      </div>
    </div>
  );
}

interface RegisterSidebarProps {
  items: UmkmListItem[];
  isLoading: boolean;
  onView: (id: string) => void;
}

function RegisterSidebar({ items, isLoading, onView }: RegisterSidebarProps) {
  const previewItems = items.slice(0, PREVIEW_LIMIT);

  return (
    <aside
      className="flex min-w-0 flex-col gap-4 max-[1080px]:grid max-[1080px]:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] max-[1080px]:items-start max-[860px]:grid-cols-1"
      aria-label="Informasi UMKM terdaftar"
    >
      <section
        className="min-w-0 rounded-[22px] border border-site-line bg-white px-[22px] pt-[22px] pb-5 shadow-[0_26px_54px_-46px_rgba(11,37,69,0.4)] max-[1080px]:px-6 max-[560px]:rounded-[20px] max-[560px]:px-4 max-[560px]:pt-5 max-[560px]:pb-[18px]"
        data-rg-reveal
        style={revealDelay(80)}
        aria-labelledby="rg-side-title"
      >
        <div>
          <span className={EYEBROW_CLASS}>Direktori UMKM</span>
          <h2
            id="rg-side-title"
            className="mt-2 text-[21px] leading-[1.25] font-extrabold tracking-[-0.02em] text-site-navy"
          >
            UMKM Terdaftar
          </h2>
          <p className="mt-[5px] text-[12.5px] leading-[1.55] text-site-slate">
            Beberapa usaha warga yang sudah tampil di direktori UMKM.
          </p>
        </div>

        {isLoading ? (
          <div
            className="mt-4 flex flex-col gap-3.5 max-[1080px]:grid max-[1080px]:grid-cols-2 max-[640px]:grid-cols-1 max-[640px]:[&>*:nth-child(2)]:hidden"
            role="status"
            aria-label="Memuat daftar UMKM terdaftar"
          >
            {[0, 1].map((item) => (
              <div
                key={item}
                className="flex flex-col gap-2 rounded-2xl border border-site-line p-3"
                aria-hidden="true"
              >
                <span className="block aspect-video animate-pulse rounded-[10px] bg-site-blue-50" />
                <span className="mt-0.5 block h-[13px] w-[62%] animate-pulse rounded-lg bg-site-blue-50" />
                <span className="block h-2.5 w-full animate-pulse rounded-lg bg-site-blue-50" />
                <span className="block h-2.5 w-[42%] animate-pulse rounded-lg bg-site-blue-50" />
              </div>
            ))}
          </div>
        ) : previewItems.length === 0 ? (
          <p className="mt-4 rounded-[14px] bg-site-blue-50 px-4 py-3.5 text-[12.5px] leading-[1.6] text-site-slate">
            Belum ada UMKM yang ditampilkan saat ini. Anda tetap bisa melanjutkan pendaftaran.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3.5 max-[1080px]:grid max-[1080px]:grid-cols-2 max-[1080px]:gap-3 max-[640px]:grid-cols-1">
            {previewItems.map((umkm) => {
              const hasPrice = umkm.lowestPrice !== null;
              return (
                <article
                  key={umkm.id}
                  className="grid grid-cols-1 overflow-hidden rounded-2xl border border-site-line bg-white max-[640px]:grid-cols-[116px_minmax(0,1fr)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-site-blue-50 max-[640px]:aspect-auto max-[640px]:min-h-[132px]">
                    {umkm.image ? (
                      <img
                        src={umkm.image}
                        alt={`Foto ${umkm.name}`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <span
                        className="absolute inset-0 flex items-center justify-center text-site-blue-400"
                        aria-hidden="true"
                      >
                        <Store className="h-7 w-7" />
                      </span>
                    )}
                    <span className="absolute top-2.5 left-2.5 max-w-[calc(100%-20px)] truncate rounded-full bg-white/95 px-[9px] py-1 text-[10.5px] leading-[1.4] font-bold text-site-blue-600 shadow-[0_6px_14px_-10px_rgba(11,37,69,0.55)] max-[640px]:top-[7px] max-[640px]:left-[7px] max-[640px]:px-[7px] max-[640px]:py-[3px] max-[640px]:text-[9.5px]">
                      {umkm.category}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5 px-3.5 pt-3 pb-[13px] max-[640px]:px-3 max-[640px]:py-2.5">
                    <h3 className="truncate text-sm leading-[1.35] font-extrabold tracking-[-0.01em] text-site-navy">
                      {umkm.name}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-[1.55] text-site-slate">
                      {umkm.description}
                    </p>
                    <div className="mt-0.5 flex flex-col gap-[3px]">
                      <span className="flex min-w-0 items-center gap-[5px] text-[11.5px] leading-[1.45] text-site-slate">
                        <MapPin
                          className="h-[13px] w-[13px] shrink-0 text-site-blue-400"
                          aria-hidden="true"
                        />
                        <span className="truncate">{umkm.address}</span>
                      </span>
                      <span className="flex min-w-0 items-center gap-[5px] text-[11.5px] leading-[1.45] text-site-slate">
                        <Store
                          className="h-[13px] w-[13px] shrink-0 text-site-blue-400"
                          aria-hidden="true"
                        />
                        <span className="truncate">{umkm.productCount} produk</span>
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2.5 border-t border-dashed border-site-line pt-[9px]">
                      <div>
                        <span className="block text-[10px] leading-[1.4] font-bold uppercase tracking-[0.05em] text-site-muted">
                          {hasPrice ? 'Mulai dari' : 'Harga'}
                        </span>
                        <span
                          className={`block text-[13.5px] leading-[1.35] font-extrabold tabular-nums text-site-blue-600 ${
                            hasPrice ? '' : 'text-[11.5px] font-semibold text-site-muted'
                          }`}
                        >
                          {hasPrice ? formatRupiah(umkm.lowestPrice) : 'Belum ada produk'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onView(umkm.id)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-site-blue-50 px-[11px] py-[7px] text-xs leading-[1.3] font-bold text-site-blue-600 transition-colors hover:bg-site-blue-500 hover:text-white ${FOCUS_RING_CLASS}`}
                        aria-label={`Lihat detail ${umkm.name}`}
                      >
                        Lihat
                        <ArrowUpRight className="h-[13px] w-[13px]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Link
          to="/umkm"
          className={`mt-4 flex items-center justify-center gap-1.5 rounded-full border border-site-line bg-white px-4 py-[11px] text-[13px] font-bold text-site-blue-600 transition-colors hover:border-site-blue-400 hover:bg-site-blue-50 ${FOCUS_RING_CLASS}`}
        >
          Lihat Semua UMKM
          <ArrowRight className="h-[15px] w-[15px]" aria-hidden="true" />
        </Link>
      </section>

      <section
        className="rounded-[22px] bg-[linear-gradient(150deg,#12365f_0%,#2b63a3_100%)] px-[22px] py-5 text-white shadow-[0_26px_54px_-36px_rgba(11,37,69,0.65)] max-[560px]:px-[18px] max-[560px]:py-[18px]"
        data-rg-reveal
        style={revealDelay(140)}
        aria-labelledby="rg-help-title"
      >
        <span
          className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full bg-white/15 text-white"
          aria-hidden="true"
        >
          <MessageCircle className="h-[18px] w-[18px]" />
        </span>
        <h2
          id="rg-help-title"
          className="mt-3 text-base leading-[1.35] font-extrabold tracking-[-0.01em]"
        >
          Butuh bantuan?
        </h2>
        <p className="mt-[5px] text-[12.5px] leading-[1.6] text-white/80">
          Tim admin siap membantu proses pendaftaran UMKM Anda melalui WhatsApp.
        </p>
        <a
          className={`mt-3 inline-flex items-center gap-1.5 border-b border-white/35 pb-0.5 text-[12.5px] leading-[1.4] font-bold text-white transition-colors hover:border-white ${FOCUS_RING_CLASS}`}
          href={waAdminUrl('Permisi, saya ingin bertanya tentang pendaftaran UMKM di Manukan Wetan.')}
          target="_blank"
          rel="noopener noreferrer"
        >
          Hubungi Admin
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>
    </aside>
  );
}

export default function Register() {
  const { goToUmkmDetail, goToUmkm } = useNavigation();
  const queryClient = useQueryClient();
  const { data: kategori = [] } = useCategories();
  const { data: umkmPreview = [], isLoading: isPreviewLoading } = useUmkmPreview();
  const { step, next, prev, isFirst, isLast } = useMultiStep(3);
  const pageRef = useRef<HTMLDivElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [umkmName, setUmkmName] = useState('');
  const [waUrl, setWaUrl] = useState('');
  const [umkmData, setUmkmData] = useState<UmkmFormValues>(createInitialUmkmData);

  useScrollReveal(pageRef, 'register', REVEAL_OPTIONS);

  const stepMeta = STEP_META[step - 1];
  const canProceed = isStepComplete(step, umkmData);

  const handleProdukChange = (
    idx: number,
    field: keyof UmkmFormProduct,
    value: string | File | null,
  ) => {
    setUmkmData((prev) => {
      const produk = [...prev.produk];
      produk[idx] = { ...produk[idx], [field]: value };
      return { ...prev, produk };
    });
  };

  const addProduk = () =>
    setUmkmData((prev) =>
      prev.produk.length >= MAX_PRODUCTS
        ? prev
        : {
            ...prev,
            produk: [...prev.produk, createEmptyProduct()],
          },
    );

  const removeProduk = (idx: number) =>
    setUmkmData((prev) => ({
      ...prev,
      produk: prev.produk.filter((_, index) => index !== idx),
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLast || !canProceed || isLoading) return;
    setIsLoading(true);

    try {
      const formData = buildUmkmCreateFormData(umkmData);
      const umkm = await umkmApi.register(formData);

      queryClient.invalidateQueries({ queryKey: ['umkm'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });

      toast.success('Registrasi UMKM berhasil!');
      const pesan = `Permisi saya dari umkm ${umkm.name} telah melakukan registrasi online. id saya ${umkm.id} mohon untuk ditinjau. Saya tunggu kabarnya, terima kasih`;
      setWaUrl(waAdminUrl(pesan));
      setUmkmName(umkm.name);
      setShowSuccessModal(true);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Gagal mendaftarkan UMKM'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`site-page relative flex min-h-screen flex-col overflow-x-clip bg-[#f6f9fd] text-site-ink antialiased [font-family:'Plus_Jakarta_Sans',system-ui,sans-serif] motion-safe:[&_[data-rg-reveal]:not(.is-revealed)]:translate-y-6 motion-safe:[&_[data-rg-reveal]:not(.is-revealed)]:opacity-0 motion-safe:[&_[data-rg-reveal].is-revealed]:animate-rg-reveal-up`}
      ref={pageRef}
    >
      <LoadingOverlay
        isLoading={isLoading}
        message="Memproses Pendaftaran UMKM..."
        variant="site"
      />
      {showSuccessModal && (
        <RegisterSuccessModal
          umkmName={umkmName}
          waUrl={waUrl}
          onClose={() => setShowSuccessModal(false)}
          onViewUmkm={goToUmkm}
        />
      )}
      <Navbar />

      <main className="flex-1">
        <section className="relative -mt-[var(--site-nav-offset,96px)] overflow-hidden bg-[linear-gradient(180deg,#fafcff_0%,#f2f7fd_62%,#f6f9fd_100%)] pt-[var(--site-nav-offset,96px)] before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(rgba(54,116,181,0.16)_1.3px,transparent_1.3px)] before:bg-[length:20px_20px] before:opacity-55 before:content-[''] before:[mask-image:linear-gradient(90deg,transparent_46%,#000_78%,transparent_100%)]">
          <div className="site-container relative z-[2] grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-center gap-12 py-12 pb-10 max-[1020px]:grid-cols-1 max-[1020px]:gap-7 max-[1020px]:py-9 max-[1020px]:pb-8 max-[560px]:py-7 max-[560px]:pb-[26px]">
            <div className="min-w-0" data-rg-reveal>
              <span className={EYEBROW_CLASS}>Pendaftaran UMKM</span>
              <h1 className="mt-3.5 max-w-[640px] text-[clamp(34px,4vw,48px)] leading-[1.1] font-extrabold tracking-[-0.03em] text-site-navy">
                Daftarkan{' '}
                <span className="px-0.5 whitespace-nowrap bg-[linear-gradient(180deg,transparent_70%,rgba(244,183,64,0.38)_70%,rgba(244,183,64,0.38)_92%,transparent_92%)] text-site-blue-500">
                  UMKM Anda
                </span>{' '}
                di Manukan Wetan
              </h1>
              <p className="mt-4 max-w-[540px] text-[15.5px] leading-[1.72] text-site-slate max-[560px]:text-[14.5px]">
                Lengkapi profil usaha, titik lokasi, dan produk unggulan Anda. Pendaftaran gratis
                dan akan ditinjau admin kelurahan sebelum tampil di direktori UMKM.
              </p>
            </div>

            <aside
              className="min-w-0 rounded-3xl border border-site-line bg-white/95 px-[26px] pt-6 pb-[22px] shadow-[0_30px_60px_-42px_rgba(11,37,69,0.45)] max-[1020px]:max-w-[600px] max-[560px]:px-[18px] max-[560px]:pt-5 max-[560px]:pb-[18px]"
              data-rg-reveal
              style={revealDelay(100)}
              aria-labelledby="rg-prep-title"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-site-blue-50 px-2.5 py-[5px] text-[11px] leading-[1.4] font-extrabold uppercase tracking-[0.06em] text-site-blue-600">
                  <ClipboardList className="h-[13px] w-[13px]" aria-hidden="true" />
                  3 langkah mudah
                </span>
                <h2
                  id="rg-prep-title"
                  className="mt-3 text-xl leading-[1.3] font-extrabold tracking-[-0.02em] text-site-navy"
                >
                  Yang perlu disiapkan
                </h2>
              </div>
              <ol className="mt-3.5 flex list-none flex-col p-0 [&>li+li]:border-t [&>li+li]:border-dashed [&>li+li]:border-site-line">
                <li className="flex items-start gap-3 py-3">
                  <span className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] bg-site-blue-50 text-[11px] leading-none font-extrabold text-site-blue-600">
                    01
                  </span>
                  <div>
                    <strong className="block text-[13.5px] leading-[1.4] font-bold text-site-navy">
                      Informasi UMKM
                    </strong>
                    <p className="mt-0.5 text-[12.5px] leading-[1.55] text-site-slate">
                      Foto usaha, nama, nomor telepon, deskripsi singkat, dan kategori.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-3">
                  <span className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] bg-site-blue-50 text-[11px] leading-none font-extrabold text-site-blue-600">
                    02
                  </span>
                  <div>
                    <strong className="block text-[13.5px] leading-[1.4] font-bold text-site-navy">
                      Alamat &amp; Lokasi
                    </strong>
                    <p className="mt-0.5 text-[12.5px] leading-[1.55] text-site-slate">
                      Alamat lengkap serta titik lokasi usaha yang ditandai di peta.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-3">
                  <span className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] bg-site-blue-50 text-[11px] leading-none font-extrabold text-site-blue-600">
                    03
                  </span>
                  <div>
                    <strong className="block text-[13.5px] leading-[1.4] font-bold text-site-navy">
                      Produk UMKM
                    </strong>
                    <p className="mt-0.5 text-[12.5px] leading-[1.55] text-site-slate">
                      Minimal satu produk dengan nama dan harga agar mudah dipesan.
                    </p>
                  </div>
                </li>
              </ol>
              <Link
                to="/umkm"
                className={`mt-1.5 flex items-center justify-between gap-2.5 border-t border-site-line pt-3.5 text-[12.5px] font-bold text-site-blue-600 transition-colors hover:text-site-blue-700 ${FOCUS_RING_CLASS} [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-[3px]`}
              >
                Lihat UMKM yang sudah terdaftar
                <ArrowRight aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </section>

        <div className="site-container pt-8 pb-[72px] max-[720px]:pt-[26px] max-[720px]:pb-14">
          <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-[26px] max-[1080px]:grid-cols-1">
            <section
              className="min-w-0 rounded-3xl border border-site-line bg-white px-[30px] pt-7 pb-[30px] shadow-[0_30px_60px_-48px_rgba(11,37,69,0.4)] max-[720px]:rounded-[22px] max-[720px]:px-[18px] max-[720px]:pt-[22px] max-[720px]:pb-[22px] min-[1081px]:sticky min-[1081px]:top-[112px]"
              data-rg-reveal
              aria-labelledby="rg-form-heading"
            >
              <header className="mb-[18px] flex items-start justify-between gap-4 max-[560px]:flex-col max-[560px]:gap-2.5">
                <div className="min-w-0">
                  <span className={EYEBROW_CLASS}>Formulir Pendaftaran</span>
                  <h2
                    id="rg-form-heading"
                    className="mt-2 text-2xl leading-[1.25] font-extrabold tracking-[-0.025em] text-site-navy max-[720px]:text-[22px]"
                  >
                    {stepMeta.title}
                  </h2>
                  <p className="mt-1.5 max-w-[520px] text-[13.5px] leading-[1.6] text-site-slate">
                    {stepMeta.description}
                  </p>
                </div>
                <span
                  className="shrink-0 rounded-full border border-site-blue-100 bg-site-blue-50 px-3 py-[7px] text-xs leading-[1.4] font-bold whitespace-nowrap text-site-blue-600"
                  aria-live="polite"
                >
                  Langkah {step} dari {UMKM_FORM_STEPS.length}
                </span>
              </header>

              <StepIndicator
                variant="site"
                steps={REGISTER_STEPS}
                currentStep={step}
                className="mb-5"
              />

              <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
                {step === 1 && (
                  <div key="step-1" className="flex flex-col gap-[18px] motion-safe:animate-rg-panel-in">
                    <div className={FIELD_CLASS}>
                      <label htmlFor="umkm-foto" className={LABEL_CLASS}>
                        Foto UMKM
                      </label>
                      <ImageUpload
                        id="umkm-foto"
                        variant="site"
                        value={umkmData.foto}
                        onChange={(file) => setUmkmData((d) => ({ ...d, foto: file }))}
                        label="Foto UMKM"
                        placeholder="Klik untuk upload foto usaha"
                      />
                      <p className={HINT_CLASS}>
                        Gunakan foto tempat usaha atau produk unggulan agar mudah dikenali warga.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-x-[18px] gap-y-4 max-[720px]:grid-cols-1">
                      <div className={`${FIELD_CLASS} col-span-full`}>
                        <label htmlFor="umkm-nama" className={LABEL_CLASS}>
                          Nama UMKM
                        </label>
                        <input
                          id="umkm-nama"
                          type="text"
                          placeholder="Contoh: Bakso Urat Mantap"
                          className={INPUT_CLASS}
                          value={umkmData.nama}
                          onChange={(e) => setUmkmData((d) => ({ ...d, nama: e.target.value }))}
                          maxLength={100}
                          required
                        />
                        <p className={HINT_CLASS}>Nama usaha yang akan tampil di direktori.</p>
                      </div>

                      <div className={FIELD_CLASS}>
                        <label htmlFor="umkm-telp" className={LABEL_CLASS}>
                          Nomor Telepon
                        </label>
                        <PhoneInput
                          id="umkm-telp"
                          value={umkmData.telp}
                          onChange={(value) => setUmkmData((d) => ({ ...d, telp: value }))}
                          placeholder="81234567890"
                          aria-describedby="umkm-telp-hint"
                          required
                        />
                        <p id="umkm-telp-hint" className={HINT_CLASS}>
                          Tanpa angka 0 di depan, minimal 9 digit setelah +62. Gunakan nomor aktif
                          WhatsApp.
                        </p>
                      </div>

                      <div className={FIELD_CLASS}>
                        <label htmlFor="umkm-kategori" className={LABEL_CLASS}>
                          Kategori
                        </label>
                        <div className="relative">
                          <select
                            id="umkm-kategori"
                            className={`${INPUT_CLASS} cursor-pointer appearance-none pr-[38px]`}
                            value={umkmData.kategori}
                            onChange={(e) =>
                              setUmkmData((d) => ({ ...d, kategori: e.target.value }))
                            }
                            required
                          >
                            <option value="">Pilih Kategori</option>
                            {kategori.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute top-1/2 right-[13px] h-4 w-4 -translate-y-1/2 text-site-slate"
                            aria-hidden="true"
                          />
                        </div>
                        <p className={HINT_CLASS}>Pilih kategori yang paling sesuai.</p>
                      </div>

                      <div className={`${FIELD_CLASS} col-span-full`}>
                        <label htmlFor="umkm-deskripsi" className={LABEL_CLASS}>
                          Deskripsi Singkat
                        </label>
                        <textarea
                          id="umkm-deskripsi"
                          placeholder="Contoh: Berdiri sejak 1990, Bakso Urat Mantap tetap konsisten menyediakan rasa yang nikmat."
                          className={`${INPUT_CLASS} block min-h-[82px] resize-y`}
                          value={umkmData.deskripsi}
                          onChange={(e) =>
                            setUmkmData((d) => ({ ...d, deskripsi: e.target.value }))
                          }
                          maxLength={LONG_TEXT_LIMIT}
                          rows={3}
                          required
                        />
                        <div className="flex items-start justify-between gap-3">
                          <p className={HINT_CLASS}>
                            Ceritakan keunikan usaha Anda dalam 1–2 kalimat.
                          </p>
                          <span className="shrink-0 text-[11.5px] leading-[1.5] font-bold tabular-nums text-site-muted">
                            {umkmData.deskripsi.length}/{LONG_TEXT_LIMIT}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div key="step-2" className="flex flex-col gap-[18px] motion-safe:animate-rg-panel-in">
                    <div className={FIELD_CLASS}>
                      <label htmlFor="umkm-alamat" className={LABEL_CLASS}>
                        Alamat UMKM
                      </label>
                      <textarea
                        id="umkm-alamat"
                        placeholder="Contoh: Jl. Bibis Tama No. 10, Manukan Wetan, Tandes, Surabaya"
                        className={`${INPUT_CLASS} block min-h-[82px] resize-y`}
                        value={umkmData.alamat}
                        onChange={(e) => setUmkmData((d) => ({ ...d, alamat: e.target.value }))}
                        maxLength={LONG_TEXT_LIMIT}
                        rows={2}
                        required
                      />
                      <div className="flex items-start justify-between gap-3">
                        <p className={HINT_CLASS}>
                          Tulis alamat lengkap termasuk RT/RW, kelurahan, dan patokan bila perlu.
                        </p>
                        <span className="shrink-0 text-[11.5px] leading-[1.5] font-bold tabular-nums text-site-muted">
                          {umkmData.alamat.length}/{LONG_TEXT_LIMIT}
                        </span>
                      </div>
                    </div>

                    <MapPicker
                      variant="site"
                      onLocationSelect={(lat, lng) =>
                        setUmkmData((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                      }
                      initialLat={umkmData.latitude}
                      initialLng={umkmData.longitude}
                    />
                  </div>
                )}

                {step === 3 && (
                  <div key="step-3" className="flex flex-col gap-[18px] motion-safe:animate-rg-panel-in">
                    <div className="flex flex-col gap-3.5">
                      {umkmData.produk.map((product, idx) => (
                        <article
                          key={idx}
                          className="rounded-2xl border border-site-line bg-[#fbfdff] px-[18px] pt-4 pb-[18px] max-[560px]:px-3.5 max-[560px]:pb-4"
                        >
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <span className="text-[11.5px] leading-[1.4] font-extrabold uppercase tracking-[0.08em] text-site-blue-600">
                              Produk {idx + 1}
                            </span>
                            {umkmData.produk.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeProduk(idx)}
                                className={`inline-flex cursor-pointer items-center gap-[5px] rounded-full border border-site-line bg-white px-2.5 py-[5px] text-[11.5px] leading-[1.4] font-bold text-site-red transition-colors hover:border-[#ecc7c4] hover:bg-[#fdf4f3] ${FOCUS_RING_CLASS}`}
                                aria-label={`Hapus produk ${idx + 1}`}
                              >
                                <Trash2 className="h-[13px] w-[13px]" aria-hidden="true" />
                                Hapus
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-[170px_minmax(0,1fr)] items-start gap-4 max-[720px]:grid-cols-1">
                            <div className={FIELD_CLASS}>
                              <label htmlFor={`product-foto-${idx}`} className={LABEL_CLASS}>
                                Foto Produk{' '}
                                <span className="rounded-full border border-site-line bg-site-blue-50 px-[7px] py-0.5 text-[10px] leading-[1.4] font-bold uppercase tracking-[0.06em] text-site-slate">
                                  Opsional
                                </span>
                              </label>
                              <ImageUpload
                                id={`product-foto-${idx}`}
                                variant="site"
                                compact
                                value={product.foto}
                                onChange={(file) => handleProdukChange(idx, 'foto', file)}
                                label={`Foto produk ${idx + 1}`}
                                placeholder="Tambah foto produk"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3 max-[720px]:grid-cols-1 [&>*:first-child]:col-span-full">
                              <div className={FIELD_CLASS}>
                                <label htmlFor={`product-nama-${idx}`} className={LABEL_CLASS}>
                                  Nama Produk
                                </label>
                                <input
                                  id={`product-nama-${idx}`}
                                  type="text"
                                  placeholder="Contoh: Bakso Urat Jumbo"
                                  className={INPUT_CLASS}
                                  value={product.nama}
                                  onChange={(e) =>
                                    handleProdukChange(idx, 'nama', e.target.value)
                                  }
                                  maxLength={100}
                                  required
                                />
                              </div>

                              <div className={FIELD_CLASS}>
                                <label htmlFor={`product-deskripsi-${idx}`} className={LABEL_CLASS}>
                                  Deskripsi Produk{' '}
                                  <span className="rounded-full border border-site-line bg-site-blue-50 px-[7px] py-0.5 text-[10px] leading-[1.4] font-bold uppercase tracking-[0.06em] text-site-slate">
                                    Opsional
                                  </span>
                                </label>
                                <input
                                  id={`product-deskripsi-${idx}`}
                                  type="text"
                                  placeholder="Contoh: Bakso urat sapi dengan kuah kaldu gurih"
                                  className={INPUT_CLASS}
                                  value={product.deskripsi}
                                  onChange={(e) =>
                                    handleProdukChange(idx, 'deskripsi', e.target.value)
                                  }
                                  maxLength={LONG_TEXT_LIMIT}
                                />
                              </div>

                              <div className={FIELD_CLASS}>
                                <label htmlFor={`product-harga-${idx}`} className={LABEL_CLASS}>
                                  Harga
                                </label>
                                <PriceInput
                                  id={`product-harga-${idx}`}
                                  value={product.harga}
                                  onChange={(value) => handleProdukChange(idx, 'harga', value)}
                                  placeholder="10.000"
                                  aria-describedby={`product-harga-hint-${idx}`}
                                  required
                                />
                                <p id={`product-harga-hint-${idx}`} className={HINT_CLASS}>
                                  Harga dalam rupiah, contoh 10.000.
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={addProduk}
                        disabled={umkmData.produk.length >= MAX_PRODUCTS}
                        className={`inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border-[1.5px] border-dashed border-site-blue-400 bg-site-blue-100/45 px-4 py-2.5 text-[13px] leading-[1.4] font-bold text-site-blue-600 transition-colors hover:border-site-blue-500 hover:bg-site-blue-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-site-blue-400 disabled:hover:bg-site-blue-100/45 ${FOCUS_RING_CLASS}`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah Produk
                      </button>
                      {umkmData.produk.length >= MAX_PRODUCTS && (
                        <p className={HINT_CLASS}>
                          Maksimal {MAX_PRODUCTS} produk per UMKM.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2.5 border-t border-site-line pt-4">
                  {!isFirst && (
                    <button type="button" onClick={prev} className={BTN_GHOST_CLASS}>
                      <ArrowLeft aria-hidden="true" />
                      Kembali
                    </button>
                  )}
                  {!isLast ? (
                    <button
                      type="button"
                      onClick={() => canProceed && next()}
                      disabled={!canProceed}
                      className={BTN_PRIMARY_CLASS}
                    >
                      Lanjut
                      <ArrowRight aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!canProceed || isLoading}
                      className={BTN_PRIMARY_CLASS}
                    >
                      {isLoading ? 'Memproses...' : 'Kirim Pendaftaran'}
                      <ArrowRight aria-hidden="true" />
                    </button>
                  )}
                </div>
                {!canProceed && (
                  <p className="-mt-2 text-right text-xs leading-[1.5] text-site-slate max-[560px]:text-left">
                    {stepMeta.requiredHint}
                  </p>
                )}
              </form>
            </section>

            <RegisterSidebar
              items={umkmPreview}
              isLoading={isPreviewLoading}
              onView={goToUmkmDetail}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
