import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus } from 'lucide-react';
import ResponsiveImage from '@/components/site/ResponsiveImage';
import {
  ACCEPTED_IMAGE_ATTR,
  ACCEPTED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGE_SIZE_MB,
} from '@/constants';

interface ImageUploadProps {
  value: File | null;
  currentImage?: string | null;
  onChange: (file: File | null) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  id?: string;
  variant?: 'default' | 'site';
  compact?: boolean;
  'aria-describedby'?: string;
}

const IMAGE_EXTENSION_REGEX = /\.(jpe?g|png|webp)$/i;

const SITE_UPLOAD_BUTTON_CLASS =
  'group relative flex w-full cursor-pointer items-center justify-center overflow-hidden border-[1.5px] border-dashed border-site-line-hover bg-[linear-gradient(180deg,var(--color-site-surface-soft),var(--color-site-blue-25))] text-site-ink transition-[border-color,background-color,box-shadow] duration-200 hover:border-site-blue-400 hover:bg-site-blue-25 hover:bg-none hover:shadow-[0_14px_30px_-24px_--alpha(var(--color-site-navy)/50%)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-site-blue-500';

export default function ImageUpload({
  value,
  currentImage,
  onChange,
  label,
  placeholder = 'Klik untuk upload foto',
  className,
  id,
  variant = 'default',
  compact = false,
  'aria-describedby': ariaDescribedBy,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentImage || null);

  useEffect(() => {
    if (!value) {
      setPreview(currentImage || null);
      return;
    }

    const objectUrl = URL.createObjectURL(value);
    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [value, currentImage]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = '';

    if (!file) {
      onChange(null);
      return;
    }

    const validType =
      ACCEPTED_IMAGE_MIME_TYPES.includes(file.type) || IMAGE_EXTENSION_REGEX.test(file.name);
    if (!validType) {
      toast.error('Format gambar harus JPG, PNG, atau WebP');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    onChange(file);
  };

  if (variant === 'site') {
    return (
      <div className={`relative min-w-0 ${className ?? ''}`}>
        <button
          id={id}
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`${SITE_UPLOAD_BUTTON_CLASS} ${
            compact ? 'min-h-[132px] rounded-[14px] p-3.5' : 'min-h-[210px] rounded-[18px] p-5'
          }`}
          aria-label={label ? `${label}: ${placeholder}` : placeholder}
          aria-describedby={ariaDescribedBy}
        >
          {preview ? (
            <>
              <ResponsiveImage
                src={preview}
                alt=""
                widths={[240, 480, 800]}
                sizes="(max-width: 640px) 92vw, 320px"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span
                className={`absolute z-[1] rounded-full bg-site-navy/80 font-bold leading-[1.3] text-white backdrop-blur-[6px] ${
                  compact ? 'right-2 bottom-2 px-2.5 py-[5px] text-[11px]' : 'right-3 bottom-3 px-3.5 py-[7px] text-xs'
                }`}
              >
                Ganti foto
              </span>
            </>
          ) : (
            <span
              className={`flex flex-col items-center text-center ${compact ? 'gap-[5px]' : 'gap-2'}`}
            >
              <span
                className={`inline-flex items-center justify-center bg-site-blue-100 text-site-blue-500 ${
                  compact
                    ? 'h-[34px] w-[34px] rounded-[10px] [&_svg]:h-[17px] [&_svg]:w-[17px]'
                    : 'h-[46px] w-[46px] rounded-[14px] [&_svg]:h-[22px] [&_svg]:w-[22px]'
                }`}
                aria-hidden="true"
              >
                <ImagePlus />
              </span>
              <span
                className={`font-bold leading-[1.4] text-site-navy ${
                  compact ? 'text-[12.5px]' : 'text-sm'
                }`}
              >
                {placeholder}
              </span>
              <span
                className={`leading-[1.45] text-site-slate ${
                  compact ? 'text-[10.5px]' : 'text-xs'
                }`}
              >
                JPG, PNG, atau WebP · maks. {MAX_IMAGE_SIZE_MB}MB
              </span>
            </span>
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_IMAGE_ATTR}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    );
  }

  const sizeClass = className ?? 'w-full h-50 md:h-120';

  return (
    <div className="flex flex-col gap-2">
      {label && <span className="mb-1 block text-base font-bold text-site-navy">{label}</span>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label={`${label ? `${label}: ` : ''}${placeholder}`}
        aria-describedby={ariaDescribedBy}
        className={`${sizeClass} flex cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-site-line-strong bg-site-surface-soft transition-[border-color,background-color] duration-200 hover:border-site-blue-400 hover:bg-site-blue-25`}
      >
        {preview ? (
          <ResponsiveImage
            src={preview}
            alt="Preview"
            widths={[320, 640, 960]}
            sizes="(max-width: 768px) 100vw, 640px"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="px-3 text-center text-xs leading-relaxed text-site-muted">
            {placeholder}
          </span>
        )}
      </button>
      <span className="text-xs leading-relaxed text-site-slate">
        Format JPG, PNG, atau WebP. Maksimal {MAX_IMAGE_SIZE_MB}MB.
      </span>
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_ATTR}
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
