import { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header.tsx';
import {
  ComposerPanel,
  type SelectedImageState,
} from './components/ComposerPanel.tsx';
import { ResultPanel } from './components/ResultPanel.tsx';
import {
  PresetsAndGuideSection,
  type HistoryEntry,
} from './components/PresetsAndGuideSection.tsx';
import {
  SAMPLE_PRESETS,
  WAREHOUSE_ORIGINS,
  type SamplePreset,
} from './data/presets.ts';
import {
  validateAnalyzeInput,
  type AnalysisMode,
  type AnalyzeResponsePayload,
} from './utils/validation.ts';

const HISTORY_STORAGE_KEY = 'gocheck_item_history_v1';

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

async function fetchImageUrlAsState(
  url: string,
  fileName: string
): Promise<SelectedImageState> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Gagal memuat gambar contoh.');
  }
  const blob = await response.blob();
  const mimeType = blob.type || 'image/jpeg';
  const file = new File([blob], fileName, { type: mimeType });
  const dataUrl = await readFileAsBase64(file);
  const base64Data = dataUrl.replace(/^data:[^;]+;base64,/, '');

  return {
    fileName,
    mimeType,
    data: base64Data,
    previewUrl: dataUrl,
    sizeBytes: blob.size,
  };
}

export default function App() {
  const [mode, setMode] = useState<AnalysisMode>('dispatch_fefo');
  const [warehouseOrigin, setWarehouseOrigin] = useState<string>(
    WAREHOUSE_ORIGINS[0]
  );
  const [prompt, setPrompt] = useState('');
  const [useSearchGrounding, setUseSearchGrounding] = useState(true);
  const [selectedImage, setSelectedImage] = useState<SelectedImageState | null>(
    null
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponsePayload | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const promptInputRef = useRef<HTMLTextAreaElement | null>(null);
  const resultPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(history.slice(0, 8))
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [history]);

  const handleSelectFile = async (file: File) => {
    setValidationError(null);
    setApiError(null);

    const preCheck = validateAnalyzeInput({
      prompt: prompt || 'cek foto stok',
      image: {
        mimeType: file.type,
        data: 'placeholder',
        sizeBytes: file.size,
      },
    });

    if (!preCheck.valid) {
      setValidationError(preCheck.errorMessage ?? 'File gambar tidak valid.');
      return;
    }

    try {
      const dataUrl = await readFileAsBase64(file);
      const base64Data = dataUrl.replace(/^data:[^;]+;base64,/, '');
      setSelectedImage({
        fileName: file.name,
        mimeType: file.type,
        data: base64Data,
        previewUrl: dataUrl,
        sizeBytes: file.size,
      });
    } catch {
      setValidationError(
        'File gambar tidak dapat dibaca. Silakan coba pilih file lain.'
      );
    }
  };

  const handleSubmit = async () => {
    setValidationError(null);
    setApiError(null);

    const check = validateAnalyzeInput({
      prompt,
      image: selectedImage
        ? {
            mimeType: selectedImage.mimeType,
            data: selectedImage.data,
            sizeBytes: selectedImage.sizeBytes,
          }
        : null,
    });

    if (!check.valid) {
      setValidationError(
        check.errorMessage ?? 'Mohon lengkapi input terlebih dahulu.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          mode,
          warehouseOrigin,
          useSearchGrounding,
          image: selectedImage
            ? {
                mimeType: selectedImage.mimeType,
                data: selectedImage.data,
                fileName: selectedImage.fileName,
              }
            : null,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data?.error?.message ??
          'Layanan CekGo sedang mengalami gangguan. Silakan coba lagi beberapa saat lagi.';
        setApiError(message);
        return;
      }

      const payload = data as AnalyzeResponsePayload;
      setResult(payload);
      if (!payload.guardrailRefused) {
        setHistory((prev) =>
          [
            { prompt: prompt.trim(), warehouseOrigin, response: payload },
            ...prev,
          ].slice(0, 8)
        );
      }
    } catch {
      setApiError(
        'Tidak dapat terhubung ke server GoCheck Item. Pastikan koneksi internet Anda stabil lalu coba lagi.'
      );
    } finally {
      setIsLoading(false);
      resultPanelRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  };

  const handleReset = () => {
    setPrompt('');
    setSelectedImage(null);
    setValidationError(null);
    setApiError(null);
    setResult(null);
    promptInputRef.current?.focus();
  };

  const handleSelectPreset = async (preset: SamplePreset) => {
    setValidationError(null);
    setApiError(null);
    setMode(preset.mode);
    setWarehouseOrigin(preset.warehouseOrigin);
    setUseSearchGrounding(preset.useSearchGrounding);
    setPrompt(preset.prompt);

    if (preset.imageUrl) {
      try {
        const imgState = await fetchImageUrlAsState(
          preset.imageUrl,
          `${preset.id}.jpg`
        );
        setSelectedImage(imgState);
      } catch {
        setSelectedImage(null);
        setValidationError(
          'Gambar contoh gagal dimuat, namun catatan stok sudah terisi dan siap diperiksa.'
        );
      }
    } else {
      setSelectedImage(null);
    }

    document
      .getElementById('panel-cek-stok')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    promptInputRef.current?.focus();
  };

  const handleLoadHistory = (entry: HistoryEntry) => {
    setValidationError(null);
    setApiError(null);
    setMode(entry.response.mode);
    setWarehouseOrigin(entry.warehouseOrigin);
    setUseSearchGrounding(entry.response.usedSearchGrounding);
    setPrompt(entry.prompt);
    setResult(entry.response);
    document
      .getElementById('panel-cek-stok')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header onResetSession={handleReset} />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-7 sm:px-6">
        {/* Single-Screen Intro */}
        <section id="panel-cek-stok" className="mb-7 scroll-mt-20">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              CekGo — Kontrol Stok &amp; Distribusi PT Sosro Jawa Tengah
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">
              Periksa foto kemasan atau catatan stok dalam satu layar untuk keputusan pengeluaran FEFO dan redistribusi cepat ke gudang berpermintaan tinggi.
            </p>
          </div>
        </section>

        {/* Primary 2-Column Workspace */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ComposerPanel
              mode={mode}
              onModeChange={setMode}
              warehouseOrigin={warehouseOrigin}
              onWarehouseChange={setWarehouseOrigin}
              prompt={prompt}
              onPromptChange={(val) => {
                setPrompt(val);
                if (validationError) setValidationError(null);
              }}
              useSearchGrounding={useSearchGrounding}
              onToggleSearchGrounding={() =>
                setUseSearchGrounding((prev) => !prev)
              }
              selectedImage={selectedImage}
              onSelectFile={handleSelectFile}
              onRemoveImage={() => {
                setSelectedImage(null);
                setValidationError(null);
              }}
              onSubmit={handleSubmit}
              onReset={handleReset}
              isLoading={isLoading}
              validationError={validationError}
              promptInputRef={promptInputRef}
            />
          </div>

          <div
            ref={resultPanelRef}
            className="lg:col-span-7 lg:sticky lg:top-20"
          >
            <ResultPanel
              result={result}
              isLoading={isLoading}
              errorMessage={apiError}
              onRetry={handleSubmit}
              onLoadFirstSample={() => handleSelectPreset(SAMPLE_PRESETS[0])}
              onLoadRedistributeSample={() =>
                handleSelectPreset(SAMPLE_PRESETS[1])
              }
            />
          </div>
        </div>

        {/* Clickable Scenarios, Session History & Guardrail Guide */}
        <div className="mt-10">
          <PresetsAndGuideSection
            onSelectPreset={handleSelectPreset}
            history={history}
            onLoadHistory={handleLoadHistory}
            onClearHistory={() => setHistory([])}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:px-6">
          <p>
            GoCheck Item · Asisten CekGo untuk PT Sosro Jawa Tengah
          </p>
          <p>Ditenagai Gemini 4 Hydrogen &amp; Google Search Grounding</p>
        </div>
      </footer>
    </div>
  );
}
