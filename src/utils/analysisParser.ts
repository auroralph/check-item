import {
  extractDomainFromUri,
  type DecisionStatus,
  type GroundingSource,
  type ImageQualityStatus,
} from './validation.ts';

export interface ParsedModelOutput {
  imageQuality: ImageQualityStatus;
  qualityFeedback: string | null;
  decisionStatus: DecisionStatus;
  guardrailRefused: boolean;
  answerMarkdown: string;
}

const STATUS_REGEX =
  /^\s*\[\[STATUS_GAMBAR:\s*(JELAS|BURAM|TIDAK_RELEVAN|TANPA_GAMBAR)\s*\]\]\s*/im;
const FEEDBACK_REGEX =
  /^\s*\[\[CATATAN_GAMBAR:\s*([^\]]+)\s*\]\]\s*/im;
const DECISION_REGEX =
  /^\s*\[\[KEPUTUSAN_CEKGO:\s*(KELUARKAN_FEFO|REDISTRIBUSI_GUDANG|KARANTINA_KADALUWARSA|FOTO_ULANG|DITOLAK_KEAMANAN|INFORMASI)\s*\]\]\s*/im;

export function parseStructuredModelOutput(
  rawText: string,
  hasImage: boolean
): ParsedModelOutput {
  let working = (rawText ?? '').trim();
  let imageQuality: ImageQualityStatus = hasImage ? 'clear' : 'none';
  let qualityFeedback: string | null = null;
  let decisionStatus: DecisionStatus = 'INFO';
  let guardrailRefused = false;

  const statusMatch = working.match(STATUS_REGEX);
  if (statusMatch) {
    const tag = statusMatch[1].toUpperCase();
    if (tag === 'JELAS') imageQuality = 'clear';
    else if (tag === 'BURAM') imageQuality = 'blurry';
    else if (tag === 'TIDAK_RELEVAN') imageQuality = 'irrelevant';
    else if (tag === 'TANPA_GAMBAR') imageQuality = 'none';
    working = working.replace(STATUS_REGEX, '').trim();
  }

  const feedbackMatch = working.match(FEEDBACK_REGEX);
  if (feedbackMatch) {
    qualityFeedback = feedbackMatch[1].trim();
    working = working.replace(FEEDBACK_REGEX, '').trim();
  }

  const decisionMatch = working.match(DECISION_REGEX);
  if (decisionMatch) {
    const code = decisionMatch[1].toUpperCase();
    if (code === 'KELUARKAN_FEFO') decisionStatus = 'DISPATCH_FEFO';
    else if (code === 'REDISTRIBUSI_GUDANG') decisionStatus = 'REDISTRIBUTE';
    else if (code === 'KARANTINA_KADALUWARSA')
      decisionStatus = 'QUARANTINE_EXPIRED';
    else if (code === 'FOTO_ULANG') decisionStatus = 'RETAKE_PHOTO';
    else if (code === 'DITOLAK_KEAMANAN') {
      decisionStatus = 'REFUSED';
      guardrailRefused = true;
    } else {
      decisionStatus = 'INFO';
    }
    working = working.replace(DECISION_REGEX, '').trim();
  }

  if (!hasImage) {
    imageQuality = 'none';
    qualityFeedback = null;
  } else if (!qualityFeedback) {
    if (imageQuality === 'blurry') {
      qualityFeedback =
        'Foto kurang tajam atau kode batch/tanggal kadaluwarsa sulit terbaca jelas.';
      if (decisionStatus === 'INFO') decisionStatus = 'RETAKE_PHOTO';
    } else if (imageQuality === 'irrelevant') {
      qualityFeedback =
        'Foto tidak menampilkan produk, kemasan, atau dokumen stok yang relevan dengan tugas gudang.';
    } else {
      qualityFeedback =
        'Foto kemasan/dokumen stok terbaca jelas dan siap dievaluasi oleh CekGo.';
    }
  }

  return {
    imageQuality,
    qualityFeedback,
    decisionStatus,
    guardrailRefused,
    answerMarkdown:
      working ||
      'Maaf, CekGo tidak menerima respons lengkap dari model. Silakan coba ulangi pemeriksaan Anda.',
  };
}

export interface RawGroundingMetadata {
  webSearchQueries?: string[];
  groundingChunks?: Array<{
    web?: {
      uri?: string;
      title?: string;
    };
  }>;
}

export function extractGroundingMetadata(metadata?: RawGroundingMetadata | null): {
  searchQueries: string[];
  sources: GroundingSource[];
} {
  if (!metadata) {
    return { searchQueries: [], sources: [] };
  }

  const searchQueries = Array.isArray(metadata.webSearchQueries)
    ? metadata.webSearchQueries
        .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        .map((q) => q.trim())
    : [];

  const seenUris = new Set<string>();
  const sources: GroundingSource[] = [];

  if (Array.isArray(metadata.groundingChunks)) {
    for (const chunk of metadata.groundingChunks) {
      const uri = chunk?.web?.uri?.trim();
      if (!uri || seenUris.has(uri)) continue;
      seenUris.add(uri);
      const title = chunk?.web?.title?.trim() || extractDomainFromUri(uri);
      sources.push({
        title,
        uri,
        domain: extractDomainFromUri(uri),
      });
    }
  }

  return { searchQueries, sources };
}

export function mapGeminiErrorToIndonesian(err: unknown): {
  status: number;
  code: string;
  message: string;
} {
  const rawMessage =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('api_key') ||
    lower.includes('api key') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('401') ||
    lower.includes('unauthenticated')
  ) {
    return {
      status: 503,
      code: 'API_KEY_UNAVAILABLE',
      message:
        'Layanan Gemini belum terhubung dengan kunci API yang valid. Periksa konfigurasi GEMINI_API_KEY di panel Secrets sebelum mencoba kembali.',
    };
  }

  if (
    lower.includes('resource_exhausted') ||
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message:
        'Batas kuota permintaan Gemini sementara telah tercapai. Tunggu beberapa saat lalu coba kirim ulang pemeriksaan Anda.',
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      code: 'MODEL_UNAVAILABLE',
      message:
        'Model AI yang diminta sedang tidak tersedia. Silakan muat ulang halaman atau coba kembali beberapa saat lagi.',
    };
  }

  if (
    lower.includes('network') ||
    lower.includes('fetch failed') ||
    lower.includes('timeout') ||
    lower.includes('econnreset')
  ) {
    return {
      status: 504,
      code: 'NETWORK_ERROR',
      message:
        'Koneksi ke server Gemini terganggu atau melampaui batas waktu. Periksa jaringan Anda dan coba lagi.',
    };
  }

  return {
    status: 500,
    code: 'UPSTREAM_ERROR',
    message:
      'Terjadi kendala saat memproses permintaan ke Gemini. Silakan periksa input Anda dan coba beberapa saat lagi.',
  };
}
