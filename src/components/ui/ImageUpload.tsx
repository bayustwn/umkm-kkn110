import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus } from 'lucide-react';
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
}

const IMAGE_EXTENSION_REGEX = /\.(jpe?g|png|webp)$/i;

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
          className={`group relative flex w-full cursor-pointer items-center justify-center overflow-hidden border-[1.5px] border-dashed border-[#b9cde4] bg-[linear-gradient(180deg,#fbfdff,#f3f8fe)] text-site-ink transition-[border-color,background-color,box-shadow] duration-200 hover:border-site-blue-400 hover:bg-[#f7fbff] hover:bg-none hover:shadow-[0_14px_30px_-24px_rgba(11,37,69,0.5)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-site-blue-500 ${
            compact ? 'min-h-[132px] rounded-[14px] p-3.5' : 'min-h-[210px] rounded-[18px] p-5'
          }`}
          aria-label={label ? `${label}: ${placeholder}` : placeholder}
        >
          {preview ? (
            <>
              <img src={preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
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
      {label && <span className="font-bold text-xl mb-2">{label}</span>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`${sizeClass} border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer bg-gray-50 hover:border-primary transition overflow-hidden`}
      >
        {preview ? (
          <img src={preview} alt="Preview" className="object-cover w-full h-full rounded-lg" />
        ) : (
          <span className="text-gray-400 text-center text-xs px-2">{placeholder}</span>
        )}
      </button>
      <span className="text-xs text-gray-500">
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
