import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
  ADMIN_HINT_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
} from '@/components/admin/styles';
import ImageUpload from '@/components/ui/ImageUpload';
import RichTextEditor from '@/components/ui/RichTextEditor';
import {
  MAX_NEWS_CONTENT_LENGTH,
  getNewsText,
  newsContentToHtml,
  sanitizeNewsHtml,
} from '@/utils/newsContent';

interface NewsFormProps {
  mode: 'create' | 'edit';
  initialTitle?: string;
  initialContent?: string;
  initialImage?: string;
  isPending: boolean;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

export default function NewsForm({
  mode,
  initialTitle = '',
  initialContent = '',
  initialImage = '',
  isPending,
  onSubmit,
  onCancel,
}: NewsFormProps) {
  const isEdit = mode === 'edit';
  const [image, setImage] = useState<File | null>(null);
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);

  const canSubmit = isEdit
    ? Boolean(title.trim() && getNewsText(content))
    : Boolean(image && title.trim() && getNewsText(content));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) {
      toast.error('Mohon lengkapi semua field');
      return;
    }

    const sanitizedContent = sanitizeNewsHtml(newsContentToHtml(content));
    if (!getNewsText(sanitizedContent)) {
      toast.error('Konten berita wajib diisi');
      return;
    }
    if (sanitizedContent.length > MAX_NEWS_CONTENT_LENGTH) {
      toast.error('Konten berita maksimal 20.000 karakter');
      return;
    }

    const formData = new FormData();
    if (image) formData.append('image', image);
    formData.append('title', title);
    formData.append('content', sanitizedContent);
    onSubmit(formData);
  };

  const contentTooLong = content.length > MAX_NEWS_CONTENT_LENGTH;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="news-image" className={ADMIN_LABEL_CLASS}>
          Gambar Berita *
        </label>
        <ImageUpload
          id="news-image"
          value={image}
          currentImage={isEdit ? initialImage : undefined}
          onChange={setImage}
          className={isEdit ? 'h-100 w-full md:h-130' : 'h-100 w-full'}
          placeholder="Upload Gambar"
        />
      </div>

      <div>
        <label htmlFor="news-title" className={ADMIN_LABEL_CLASS}>
          Judul Berita *
        </label>
        <input
          id="news-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={ADMIN_INPUT_CLASS}
          placeholder="Masukkan judul berita"
          maxLength={200}
          required
        />
      </div>

      <div>
        <label id="news-content-label" htmlFor="news-content" className={ADMIN_LABEL_CLASS}>
          Konten Berita *
        </label>
        <RichTextEditor
          id="news-content"
          value={content}
          onChange={setContent}
          aria-labelledby="news-content-label"
          aria-describedby="news-content-hint"
        />
        <p
          className={`mt-2 text-right text-xs tabular-nums ${
            contentTooLong ? 'font-semibold text-site-red-strong' : 'text-site-muted'
          }`}
        >
          {content.length.toLocaleString('id-ID')} /{' '}
          {MAX_NEWS_CONTENT_LENGTH.toLocaleString('id-ID')} karakter
        </p>
        <p id="news-content-hint" className={ADMIN_HINT_CLASS}>
          Gunakan toolbar untuk menebalkan, membuat daftar, atau menambahkan kutipan.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY_CLASS}>
          Batal
        </button>
        <button
          type="submit"
          disabled={!canSubmit || isPending}
          className={ADMIN_BTN_PRIMARY_CLASS}
        >
          {isPending
            ? isEdit
              ? 'Memperbarui...'
              : 'Menambahkan...'
            : isEdit
              ? 'Perbarui Berita'
              : 'Tambah Berita'}
        </button>
      </div>
    </form>
  );
}
