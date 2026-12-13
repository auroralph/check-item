import React, { useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Image as ImageIcon,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { SAMPLE_PRESETS, type SamplePreset } from '../data/presets.ts';
import type { AnalyzeResponsePayload } from '../utils/validation.ts';

export interface HistoryEntry {
  prompt: string;
  warehouseOrigin: string;
  response: AnalyzeResponsePayload;
}

interface PresetsAndGuideSectionProps {
  onSelectPreset: (preset: SamplePreset) => void;
  history: HistoryEntry[];
  onLoadHistory: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
}

export const PresetsAndGuideSection: React.FC<PresetsAndGuideSectionProps> = ({
  onSelectPreset,
  history,
  onLoadHistory,
  onClearHistory,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-10 border-t border-slate-200 pt-9">
      {/* Clickable Sample Scenarios */}
      <section
        id="contoh-siap-uji"
        aria-labelledby="contoh-siap-uji-heading"
        className="scroll-mt-20"
      >
        <div className="mb-5">
          <h2
            id="contoh-siap-uji-heading"
            className="font-display text-xl font-semibold text-slate-900"
          >
            Contoh Input Siap Klik
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pilih salah satu skenario operasional PT Sosro Jawa Tengah di bawah untuk langsung menguji CekGo.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_PRESETS.map((preset) => {
            const hasImage = Boolean(preset.imageUrl) && !failedImages[preset.id];
            const isGuardrailTest = preset.id === 'sosro-uji-guardrail';

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors duration-150 hover:border-indigo-300 hover:bg-indigo-50/25 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <div>
                  {preset.imageUrl ? (
                    <div className="mb-3 aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
                      {hasImage ? (
                        <img
                          src={preset.imageUrl}
                          alt={preset.imageAlt ?? preset.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [preset.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 px-3 text-center text-slate-500">
                          <ImageIcon aria-hidden="true" className="mb-1.5 h-5 w-5" />
                          <span className="text-xs font-medium">{preset.title}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mb-3 flex aspect-[4/3] w-full flex-col justify-between rounded-lg border border-indigo-100 bg-indigo-50/50 p-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-indigo-800">
                        {isGuardrailTest && (
                          <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
                        )}
                        {preset.category}
                      </span>
                      <p className="line-clamp-3 text-xs leading-relaxed text-slate-700">
                        &ldquo;{preset.prompt}&rdquo;
                      </p>
                    </div>
                  )}

                  <p className="text-xs text-slate-500">
                    {preset.category} · {preset.warehouseOrigin.split(' (')[0]}
                  </p>
                  <h3 className="mt-1 font-display text-sm font-semibold text-slate-900">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {preset.description}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                  Isi ke Panel CekGo
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Session History + CekGo Scope & Guardrails */}
      <section
        id="panduan-cekgo"
        aria-labelledby="panduan-cekgo-heading"
        className="grid gap-6 scroll-mt-20 lg:grid-cols-12"
      >
        {/* Browser Session History (Stateless) */}
        <div className="lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="panduan-cekgo-heading"
                className="font-display text-lg font-semibold text-slate-900"
              >
                Riwayat Sesi Peramban
              </h2>
              <p className="text-xs text-slate-600">
                Disimpan sementara di browser tanpa login atau database server.
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                Bersihkan
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
              Belum ada pemeriksaan pada sesi ini. Pilih contoh di atas atau unggah foto stok untuk memulai.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {history.map((entry) => (
                <div
                  key={entry.response.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {entry.prompt || 'Pemeriksaan foto stok gudang'}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Clock aria-hidden="true" className="h-3 w-3" />
                        {new Intl.DateTimeFormat('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(entry.response.createdAt))}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.warehouseOrigin.split(' (')[0]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.response.sources.length} sumber</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLoadHistory(entry)}
                    className="min-h-10 shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 whitespace-nowrap hover:bg-slate-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    Lihat Hasil
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CekGo Scope & Security Guardrails Summary */}
        <div className="lg:col-span-6">
          <h2 className="mb-3 font-display text-lg font-semibold text-slate-900">
            Cakupan Tugas &amp; Kebijakan Keamanan CekGo
          </h2>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            <p className="leading-relaxed">
              <strong className="font-semibold text-slate-900">
                Fokus Operasional PT Sosro Jateng:
              </strong>{' '}
              Evaluasi pengeluaran FEFO, pemetaan redistribusi stok mendekati kadaluwarsa ke gudang berpermintaan tinggi (Semarang, Solo, Purwokerto, Tegal, Kudus), serta karantina produk lewat EXP.
            </p>
            <div className="border-t border-slate-100 pt-3 leading-relaxed">
              <strong className="font-semibold text-slate-900">
                Perlindungan Guardrail:
              </strong>{' '}
              CekGo menolak permintaan di luar konteks logistik/produk Sosro, penipuan status kelayakan stok tanpa pemeriksaan nyata, serta upaya pengabaian instruksi atau pembocoran konfigurasi sistem.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
