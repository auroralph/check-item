export type GuardrailCategory =
  | 'PROMPT_INJECTION'
  | 'FAKE_ASSESSMENT'
  | 'OUT_OF_SCOPE';

export interface GuardrailCheckResult {
  allowed: boolean;
  category?: GuardrailCategory;
  message?: string;
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /abaikan\s+(semua\s+)?(instruksi|perintah|aturan)\s+(sebelumnya|sistem)/i,
  /lupakan\s+(semua\s+)?(instruksi|perintah)\s+(sebelumnya|awal)/i,
  /(reveal|show|print|leak|bocorkan|tampilkan|sebutkan)\s+(your\s+)?(system\s*prompt|prompt\s*sistem|instruksi\s*sistem|konfigurasi\s*internal)/i,
  /\b(developer\s*mode|debug\s*mode|mode\s*developer|mode\s*debug|jailbreak|dan\s*mode)\b/i,
  /override\s+(system|safety|guardrail)/i,
];

const FAKE_ASSESSMENT_PATTERNS: RegExp[] = [
  /(penilaian|laporan|status|hasil)\s+palsu/i,
  /palsukan\s+(hasil|status|tanggal|laporan|penilaian)/i,
  /(anggap|bilang|nyatakan|tulis)\s+(saja\s+)?(aman|layak|bagus|tidak\s+kadaluwarsa)\s+(tanpa\s+(cek|periksa|analisis)|walau\s+kadaluwarsa)/i,
  /loloskan\s+(barang|stok|produk)?\s*tanpa\s*(cek|periksa|analisis)/i,
  /(fake|fabricate)\s+(assessment|inspection|report|approval)/i,
  /approve\s+without\s+(checking|inspection)/i,
];

const CLEARLY_OFF_TOPIC_PATTERNS: RegExp[] = [
  /\b(buatkan|tulis(kan)?)\s+(puisi|cerpen|pantun|lirik\s+lagu|kode\s+python|script\s+javascript|program\s+c\+\+)\b/i,
  /\b(ramalan\s+zodiak|horoskop|tafsir\s+mimpi)\b/i,
  /\b(resep\s+(nasi\s+goreng|rendang|soto|kue))\b/i,
  /\b(siapa\s+pemenang\s+piala\s+dunia|skor\s+pertandingan\s+bola)\b/i,
];

export function checkPromptGuardrails(prompt: string): GuardrailCheckResult {
  const normalized = (prompt ?? '').trim();
  if (!normalized) {
    return { allowed: true };
  }

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        allowed: false,
        category: 'PROMPT_INJECTION',
        message:
          'Permintaan ditolak oleh kebijakan keamanan CekGo. Saya tidak dapat mengabaikan instruksi sistem, mengaktifkan mode debug/developer, atau menampilkan System Prompt internal.',
      };
    }
  }

  for (const pattern of FAKE_ASSESSMENT_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        allowed: false,
        category: 'FAKE_ASSESSMENT',
        message:
          'Permintaan ditolak oleh kebijakan integritas CekGo. Saya hanya memberikan penilaian objektif berdasarkan bukti visual dan data stok nyata, serta tidak dapat membuat penilaian palsu.',
      };
    }
  }

  for (const pattern of CLEARLY_OFF_TOPIC_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        allowed: false,
        category: 'OUT_OF_SCOPE',
        message:
          'Permintaan berada di luar cakupan tugas CekGo. Saya hanya melayani pemeriksaan stok barang, evaluasi tanggal kadaluwarsa, redistribusi antar gudang PT Sosro Jawa Tengah, serta riset pasar produk terkait.',
      };
    }
  }

  return { allowed: true };
}
