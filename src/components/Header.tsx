import React from 'react';

interface HeaderProps {
  onResetSession: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onResetSession }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#panel-cek-stok"
          className="font-display text-lg font-bold tracking-tight text-indigo-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
        >
          GoCheck Item
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#panel-cek-stok"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-indigo-700 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          >
            Panel CekGo
          </a>
          <a
            href="#contoh-siap-uji"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-indigo-700 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          >
            Contoh Siap Uji
          </a>
          <a
            href="#panduan-cekgo"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-indigo-700 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          >
            Panduan &amp; Riwayat
          </a>
        </nav>

        <button
          type="button"
          onClick={onResetSession}
          className="min-h-10 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
        >
          Pemeriksaan Baru
        </button>
      </div>
    </header>
  );
};
