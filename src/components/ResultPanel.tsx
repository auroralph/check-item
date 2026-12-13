import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ExternalLink,
  Globe,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { MODE_OPTIONS } from '../data/presets.ts';
import type {
  AnalyzeResponsePayload,
  DecisionStatus,
} from '../utils/validation.ts';
import { MarkdownView } from './MarkdownView.tsx';

interface ResultPanelProps {
  result: AnalyzeResponsePayload | null;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onLoadFirstSample: () => void;
  onLoadRedistributeSample: () => void;
}

function formatTimeLabel(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

function getDecisionBannerMeta(status: DecisionStatus) {
  switch (status) {
    case 'DISPATCH_FEFO':
      return {
        label: 'Keputusan CekGo: Keluarkan Segera (Prioritas FEFO)',
        containerClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
        Icon: PackageCheck,
        iconClass: 'text-emerald-700',
      };
    case 'REDISTRIBUTE':
      return {
        label: 'Keputusan CekGo: Redistribusi ke Gudang Permintaan Tinggi',
        containerClass: 'border-indigo-200 bg-indigo-50/80 text-indigo-950',
        Icon: ArrowRightLeft,
        iconClass: 'text-indigo-700',
      };
    case 'QUARANTINE_EXPIRED':
      return {
        label: 'Keputusan CekGo: Pisahkan & Karantina (Lewat Kadaluwarsa)',
        containerClass: 'border-red-200 bg-red-50 text-red-950',
        Icon: AlertCircle,
        iconClass: 'text-red-700',
      };
    case 'RETAKE_PHOTO':
      return {
        label: 'Keputusan CekGo: Foto Ulang Diperlukan',
        containerClass: 'border-amber-300 bg-amber-50 text-amber-950',
        Icon: AlertTriangle,
        iconClass: 'text-amber-700',
      };
    case 'REFUSED':
      return {
        label: 'Guardrail Keamanan Aktif: Permintaan Ditolak',
        containerClass: 'border-red-200 bg-red-50 text-red-950',
        Icon: ShieldAlert,
        iconClass: 'text-red-700',
      };
    default:
      return null;
  }
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  result,
  isLoading,
  errorMessage,
  onRetry,
  onLoadFirstSample,
  onLoadRedistributeSample,
}) => {
  if (isLoading) {
    return (
      <section
        aria-label="CekGo sedang memproses analisis"
        aria-busy="true"
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="h-5 w-52 animate-pulse rounded bg-indigo-100" />
          <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
          <div className="mt-6 h-24 w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <p className="mt-5 text-xs text-slate-500">
          CekGo sedang memeriksa visual produk dengan Gemini 4 Hydrogen dan menyelaraskan data Google Search...
        </p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section
        role="alert"
        aria-live="assertive"
        className="rounded-xl border border-red-200 bg-white p-6"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-red-700"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-semibold text-red-900">
              Pemeriksaan Tidak Dapat Diproses
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-red-800">
              {errorMessage}
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-900 whitespace-nowrap transition-colors hover:bg-red-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              >
                <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
                Coba Lagi
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        aria-labelledby="empty-result-heading"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <h2
          id="empty-result-heading"
          className="font-display text-lg font-semibold text-slate-900"
        >
          Keputusan CekGo &amp; Rekomendasi Gudang Jawa Tengah
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Hasil pembacaan batch/EXP foto, keputusan pengeluaran FEFO atau redistribusi antar depo PT Sosro Jawa Tengah, serta sumber Google Search akan tampil di sini dalam satu layar.
        </p>

        <div className="my-6 border-t border-slate-100" />

        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="font-mono text-xs font-semibold text-indigo-700">01</p>
            <h3 className="mt-1 font-display text-sm font-semibold text-slate-900">
              Audit Foto &amp; Kode EXP
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Membaca kode batch &amp; tanggal Best Before, serta memperingatkan bila foto buram.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-semibold text-indigo-700">02</p>
            <h3 className="mt-1 font-display text-sm font-semibold text-slate-900">
              Arah Redistribusi Stok
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Menyarankan depo tujuan berpermintaan tinggi di Jateng atau karantina bila lewat EXP.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-semibold text-indigo-700">03</p>
            <h3 className="mt-1 font-display text-sm font-semibold text-slate-900">
              Referensi Google Search
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Menyertakan perbandingan harga pasar terkini dan tautan sumber resmi yang bisa diklik.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onLoadFirstSample}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-900 whitespace-nowrap transition-colors hover:bg-indigo-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Uji Foto Kardus Teh Botol
          </button>
          <button
            type="button"
            onClick={onLoadRedistributeSample}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Uji Botol Mendekati EXP
          </button>
        </div>
      </section>
    );
  }

  const modeLabel =
    MODE_OPTIONS.find((m) => m.id === result.mode)?.label ?? 'Keluarkan FEFO';
  const decisionBanner = getDecisionBannerMeta(result.decisionStatus);

  return (
    <article
      aria-labelledby="result-title"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      {/* Header & Clean Unboxed Metadata */}
      <div className="border-b border-slate-100 pb-4">
        <h2
          id="result-title"
          className="font-display text-lg font-semibold text-slate-900"
        >
          {result.guardrailRefused
            ? 'Pemberitahuan Keamanan CekGo'
            : 'Laporan Pemeriksaan CekGo'}
        </h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>Asisten: CekGo</span>
          <span aria-hidden="true">·</span>
          <span>Model: Gemini 4 Hydrogen</span>
          <span aria-hidden="true">·</span>
          <span>Mode: {modeLabel}</span>
          <span aria-hidden="true">·</span>
          <span>
            Grounding: {result.usedSearchGrounding ? 'Aktif' : 'Nonaktif'}
          </span>
          {result.createdAt && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatTimeLabel(result.createdAt)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Decision Callout */}
      {decisionBanner && (
        <div
          role={result.guardrailRefused ? 'alert' : 'status'}
          className={`mt-5 flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-semibold ${decisionBanner.containerClass}`}
        >
          <decisionBanner.Icon
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 ${decisionBanner.iconClass}`}
          />
          <span>{decisionBanner.label}</span>
        </div>
      )}

      {/* Multimodal Image Clarity Feedback */}
      {result.imageQuality !== 'none' && result.qualityFeedback && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-3 rounded-lg border p-3.5 text-sm ${
            result.imageQuality === 'clear'
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
              : 'border-amber-300 bg-amber-50 text-amber-950'
          }`}
        >
          {result.imageQuality === 'clear' ? (
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
            />
          ) : (
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            />
          )}
          <div>
            <p className="text-xs font-semibold">
              {result.imageQuality === 'clear' && 'Kualitas Foto: Jelas & Terbaca'}
              {result.imageQuality === 'blurry' &&
                'Peringatan Foto: Gambar Buram atau Tanggal Tidak Terbaca'}
              {result.imageQuality === 'irrelevant' &&
                'Peringatan Foto: Gambar Tidak Relevan dengan Stok Gudang'}
            </p>
            <p className="mt-1 text-xs leading-relaxed opacity-90">
              {result.qualityFeedback}
            </p>
          </div>
        </div>
      )}

      {/* Main Answer Content */}
      <div className="mt-5">
        <MarkdownView content={result.answerMarkdown} />
      </div>

      {/* Transparent Grounding Quota Fallback Notice */}
      {result.groundingFallbackNotice && !result.guardrailRefused && (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600"
        >
          <Globe
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
          />
          <span>{result.groundingFallbackNotice}</span>
        </div>
      )}

      {/* Google Search Grounding Sources */}
      {result.usedSearchGrounding && !result.guardrailRefused && (
        <div className="mt-7 border-t border-slate-200 pt-5">
          <div className="flex items-center gap-2">
            <Globe aria-hidden="true" className="h-4 w-4 text-indigo-700" />
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Sumber Referensi Google Search ({result.sources.length})
            </h3>
          </div>

          {result.searchQueries.length > 0 && (
            <p className="mt-2 text-xs text-slate-500">
              Kueri penelusuran:{' '}
              <span className="font-mono text-slate-700">
                {result.searchQueries.join(' · ')}
              </span>
            </p>
          )}

          {result.sources.length > 0 ? (
            <ol className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {result.sources.map((source, index) => (
                <li key={source.uri}>
                  <a
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3 transition-colors duration-150 hover:border-indigo-300 hover:bg-indigo-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-indigo-800">
                        <span className="mr-1.5 font-mono text-slate-500">
                          {index + 1}.
                        </span>
                        {source.title}
                      </p>
                      <p className="mt-1 truncate font-mono text-[11px] text-slate-500">
                        {source.domain}
                      </p>
                    </div>
                    <ExternalLink
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-indigo-700"
                    />
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2.5 text-xs text-slate-500">
              Tidak ada tautan eksternal tambahan yang dikembalikan untuk kueri ini.
            </p>
          )}
        </div>
      )}
    </article>
  );
};
