import React, { useRef, useState } from 'react';
import {
  ImagePlus,
  Search,
  Send,
  Trash2,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { MODE_OPTIONS, WAREHOUSE_ORIGINS } from '../data/presets.ts';
import type { AnalysisMode } from '../utils/validation.ts';

export interface SelectedImageState {
  fileName: string;
  mimeType: string;
  data: string;
  previewUrl: string;
  sizeBytes: number;
}

interface ComposerPanelProps {
  mode: AnalysisMode;
  onModeChange: (mode: AnalysisMode) => void;
  warehouseOrigin: string;
  onWarehouseChange: (warehouse: string) => void;
  prompt: string;
  onPromptChange: (value: string) => void;
  useSearchGrounding: boolean;
  onToggleSearchGrounding: () => void;
  selectedImage: SelectedImageState | null;
  onSelectFile: (file: File) => void;
  onRemoveImage: () => void;
  onSubmit: () => void;
  onReset: () => void;
  isLoading: boolean;
  validationError: string | null;
  promptInputRef: React.RefObject<HTMLTextAreaElement | null>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export const ComposerPanel: React.FC<ComposerPanelProps> = ({
  mode,
  onModeChange,
  warehouseOrigin,
  onWarehouseChange,
  prompt,
  onPromptChange,
  useSearchGrounding,
  onToggleSearchGrounding,
  selectedImage,
  onSelectFile,
  onRemoveImage,
  onSubmit,
  onReset,
  isLoading,
  validationError,
  promptInputRef,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const activeModeMeta = MODE_OPTIONS.find((item) => item.id === mode);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <section
      aria-labelledby="composer-heading"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="mb-5">
        <h2
          id="composer-heading"
          className="font-display text-lg font-semibold text-slate-900"
        >
          Panel Pemeriksaan CekGo
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Unggah foto kemasan, tabel stok, atau tulis detail batch untuk evaluasi cepat.
        </p>
      </div>

      {/* Mode Segmented Tabs */}
      <div className="mb-4">
        <span className="mb-2 block text-xs font-semibold text-slate-700">
          Tujuan Pemeriksaan
        </span>
        <div
          role="tablist"
          aria-label="Tujuan pemeriksaan stok"
          className="grid grid-cols-3 gap-1 rounded-lg bg-indigo-50/70 p-1"
        >
          {MODE_OPTIONS.map((option) => {
            const active = option.id === mode;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(option.id)}
                className={`min-h-10 rounded-md px-2 py-2 text-xs font-semibold whitespace-nowrap truncate transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  active
                    ? 'bg-white text-indigo-900 shadow-sm'
                    : 'text-slate-600 hover:text-indigo-900'
                }`}
              >
                <span className="hidden sm:inline">{option.label}</span>
                <span className="sm:hidden">{option.shortLabel}</span>
              </button>
            );
          })}
        </div>
        {activeModeMeta && (
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            {activeModeMeta.helper}
          </p>
        )}
      </div>

      {/* Warehouse Origin Select */}
      <div className="mb-5">
        <label
          htmlFor="warehouse-origin-select"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Lokasi Gudang / Depo Asal (Jawa Tengah)
        </label>
        <select
          id="warehouse-origin-select"
          value={warehouseOrigin}
          onChange={(e) => onWarehouseChange(e.target.value)}
          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15"
        >
          {WAREHOUSE_ORIGINS.map((wh) => (
            <option key={wh} value={wh}>
              {wh}
            </option>
          ))}
        </select>
      </div>

      <div className="my-5 border-t border-slate-100" />

      {/* Multimodal Image Upload */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            id="image-upload-label"
            className="text-xs font-semibold text-slate-700"
          >
            Foto Produk / Batch / Screenshot Stok
          </span>
          <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
            JPG · PNG · WEBP · 5 MB
          </span>
        </div>

        <input
          ref={fileInputRef}
          id="image-upload-input"
          type="file"
          tabIndex={-1}
          aria-hidden="true"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="sr-only"
        />

        {!selectedImage ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-lg border border-dashed p-4 text-center transition-colors duration-150 ${
              isDragging
                ? 'border-indigo-600 bg-indigo-50/70'
                : 'border-slate-300 bg-slate-50/70'
            }`}
          >
            <ImagePlus
              aria-hidden="true"
              className="mx-auto mb-2 h-6 w-6 text-indigo-600"
            />
            <p className="text-sm font-medium text-slate-800">
              Seret foto kemasan atau screenshot tabel stok ke sini
            </p>
            <p className="mt-1 text-xs text-slate-500">
              CekGo otomatis mengevaluasi ketajaman foto dan keterbacaan tanggal EXP.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-800 whitespace-nowrap transition-colors duration-150 hover:bg-indigo-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Unggah Foto / Screenshot
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <div className="relative aspect-[16/10] w-full bg-slate-100">
              <img
                src={selectedImage.previewUrl}
                alt={`Pratinjau gambar: ${selectedImage.fileName}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {selectedImage.fileName}
                </p>
                <p className="font-mono text-xs text-slate-500">
                  {selectedImage.mimeType.replace('image/', '').toUpperCase()} ·{' '}
                  {formatBytes(selectedImage.sizeBytes)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-10 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Ganti
                </button>
                <button
                  type="button"
                  onClick={onRemoveImage}
                  aria-label={`Hapus gambar ${selectedImage.fileName}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 whitespace-nowrap hover:bg-red-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Prompt Textarea */}
      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="prompt-textarea"
            className="text-xs font-semibold text-slate-700"
          >
            Catatan Stok / Pertanyaan untuk CekGo
          </label>
          <span className="font-mono text-xs text-slate-400">
            {prompt.trim().length} karakter
          </span>
        </div>
        <textarea
          ref={promptInputRef}
          id="prompt-textarea"
          rows={3}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Contoh: Stok Teh Botol 40 dus EXP minggu depan di Depo Purwokerto, sebaiknya didistribusikan ke gudang mana?"
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15"
        />
      </div>

      {/* Google Search Grounding Switch */}
      <div className="mb-5 flex items-center justify-between gap-4 rounded-lg border border-indigo-100 bg-indigo-50/40 px-3.5 py-3">
        <div className="flex items-start gap-2.5">
          <Search
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700"
          />
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Google Search Grounding
            </p>
            <p className="text-xs text-slate-600">
              Lengkapi keputusan dengan harga ritel terkini &amp; referensi web resmi.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={useSearchGrounding}
          aria-label="Aktifkan Google Search Grounding"
          onClick={onToggleSearchGrounding}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
            useSearchGrounding ? 'bg-indigo-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
              useSearchGrounding ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Inline Validation Alert */}
      {validationError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
          />
          <span>{validationError}</span>
        </div>
      )}

      {/* Primary Action Row */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Send aria-hidden="true" className="h-4 w-4" />
          {isLoading ? 'CekGo Sedang Memeriksa...' : 'Periksa dengan CekGo'}
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={isLoading}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 whitespace-nowrap transition-colors duration-150 hover:bg-slate-50 disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          Reset
        </button>
      </div>
    </section>
  );
};
