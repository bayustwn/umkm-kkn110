import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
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
}

const IMAGE_EXTENSION_REGEX = /\.(jpe?g|png|webp)$/i;

export default function ImageUpload({
  value,
  currentImage,
  onChange,
  label,
  placeholder = 'Klik untuk upload foto',
  className = 'w-full h-50 md:h-120',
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

  return (
    <div className="flex flex-col gap-2">
      {label && <span className="font-bold text-xl mb-2">{label}</span>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`${className} border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer bg-gray-50 hover:border-primary transition overflow-hidden`}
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
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_ATTR}
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
