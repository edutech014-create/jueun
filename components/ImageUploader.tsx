"use client";

import { useRef } from "react";
import Image from "next/image";

interface Props {
  image: string | null;
  fileName: string;
  onUpload: (base64: string, name: string) => void;
  onRemove: () => void;
}

export default function ImageUploader({ image, fileName, onUpload, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      onUpload(base64, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      onUpload(base64, file.name);
    };
    reader.readAsDataURL(file);
  };

  if (image) {
    return (
      <div className="space-y-3">
        <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
          <Image
            src={image}
            alt="업로드된 문제"
            width={800}
            height={500}
            className="w-full object-contain max-h-72"
            unoptimized
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 truncate">{fileName}</span>
          <button
            onClick={onRemove}
            className="text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            삭제
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => inputRef.current?.click()}
      className="border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all"
    >
      <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      <div className="text-center">
        <p className="text-sm font-medium text-gray-600">클릭하거나 사진을 드래그하세요</p>
        <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG 지원</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
