import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCreateNews } from '@/hooks/useNews';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import ImageUpload from '@/components/ui/ImageUpload';
import RichTextEditor from '@/components/ui/RichTextEditor';
import {
  MAX_NEWS_CONTENT_LENGTH,
  getNewsText,
  newsContentToHtml,
  sanitizeNewsHtml,
} from '@/utils/newsContent';

export default function AddNews() {
  const navigate = useNavigate();
  const createNews = useCreateNews();
  const [formData, setFormData] = useState({ image: null as File | null, title: '', content: '' });

  const canSubmit = () =>
    Boolean(formData.image && formData.title.trim() && getNewsText(formData.content));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit()) {
      toast.error('Mohon lengkapi semua field');
      return;
    }

    const content = sanitizeNewsHtml(newsContentToHtml(formData.content));
    if (!getNewsText(content)) {
      toast.error('Konten berita wajib diisi');
      return;
    }
    if (content.length > MAX_NEWS_CONTENT_LENGTH) {
      toast.error('Konten berita maksimal 20.000 karakter');
      return;
    }

    const data = new FormData();
    data.append('image', formData.image!);
    data.append('title', formData.title);
    data.append('content', content);

    createNews.mutate(data, { onSuccess: () => navigate('/admin/berita') });
  };

  return (
    <div className="py-15 md:px-10 md:py-[2%]">
      <LoadingOverlay isLoading={createNews.isPending} message="Menambahkan Berita..." />
      <div className="mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Tambah Berita</h1>
          <p className="text-gray-600">Tambahkan berita baru untuk ditampilkan di halaman berita</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Gambar Berita *</label>
            <ImageUpload
              value={formData.image}
              onChange={(file) => setFormData((d) => ({ ...d, image: file }))}
              className="w-full h-100 mt-2"
              placeholder="Upload Gambar"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Judul Berita *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData((d) => ({ ...d, title: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="Masukkan judul berita"
              maxLength={200}
            />
          </div>
          <div>
            <label
              htmlFor="news-content"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Konten Berita *
            </label>
            <RichTextEditor
              id="news-content"
              value={formData.content}
              onChange={(content) => setFormData((d) => ({ ...d, content }))}
            />
            <p
              className={`mt-2 text-right text-xs ${
                formData.content.length > MAX_NEWS_CONTENT_LENGTH
                  ? 'text-red-500'
                  : 'text-gray-400'
              }`}
            >
              {formData.content.length.toLocaleString('id-ID')} /{' '}
              {MAX_NEWS_CONTENT_LENGTH.toLocaleString('id-ID')} karakter
            </p>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => navigate('/admin/berita')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!canSubmit() || createNews.isPending}
              className="px-6 py-2 bg-primary text-white rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createNews.isPending ? 'Menambahkan...' : 'Tambah Berita'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
