export type AnalysisMode = 'dispatch_fefo' | 'redistribute' | 'market_verify';

export type ImageQualityStatus = 'clear' | 'blurry' | 'irrelevant' | 'none';

export type DecisionStatus =
  | 'DISPATCH_FEFO'
  | 'REDISTRIBUTE'
  | 'QUARANTINE_EXPIRED'
  | 'RETAKE_PHOTO'
  | 'REFUSED'
  | 'INFO';

export interface GroundingSource {
  title: string;
  uri: string;
  domain: string;
}

export interface AnalyzeRequestPayload {
  prompt: string;
  mode: AnalysisMode;
  useSearchGrounding: boolean;
  warehouseOrigin?: string;
  image?: {
    mimeType: string;
    data: string;
    fileName?: string;
  } | null;
}

export interface AnalyzeResponsePayload {
  id: string;
  createdAt: string;
  mode: AnalysisMode;
  model: string;
  usedSearchGrounding: boolean;
  groundingFallbackNotice?: string | null;
  imageQuality: ImageQualityStatus;
  qualityFeedback: string | null;
  decisionStatus: DecisionStatus;
  guardrailRefused: boolean;
  answerMarkdown: string;
  searchQueries: string[];
  sources: GroundingSource[];
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ValidationResult {
  valid: boolean;
  errorCode?:
    | 'EMPTY_INPUT'
    | 'INVALID_FILE_TYPE'
    | 'FILE_TOO_LARGE'
    | 'INVALID_IMAGE_DATA';
  errorMessage?: string;
}

export function estimateBase64Bytes(base64: string): number {
  const cleaned = base64.replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleaned) return 0;
  const paddingMatch = cleaned.match(/=+$/);
  const padding = paddingMatch ? paddingMatch[0].length : 0;
  return Math.max(0, Math.floor((cleaned.length * 3) / 4) - padding);
}

export function validateAnalyzeInput(input: {
  prompt?: string | null;
  image?: {
    mimeType?: string | null;
    data?: string | null;
    sizeBytes?: number | null;
  } | null;
}): ValidationResult {
  const trimmedPrompt = (input.prompt ?? '').trim();
  const hasImage = Boolean(input.image && (input.image.data || input.image.mimeType));

  if (!trimmedPrompt && !hasImage) {
    return {
      valid: false,
      errorCode: 'EMPTY_INPUT',
      errorMessage:
        'Mohon masukkan detail stok/pertanyaan atau unggah foto barang terlebih dahulu sebelum memulai analisis CekGo.',
    };
  }

  if (input.image && hasImage) {
    const mime = (input.image.mimeType ?? '').toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
      return {
        valid: false,
        errorCode: 'INVALID_FILE_TYPE',
        errorMessage:
          'Format file tidak didukung. Silakan unggah foto atau screenshot berformat JPG, PNG, atau WEBP.',
      };
    }

    const byteSize =
      typeof input.image.sizeBytes === 'number' && input.image.sizeBytes >= 0
        ? input.image.sizeBytes
        : estimateBase64Bytes(input.image.data ?? '');

    if (byteSize <= 0) {
      return {
        valid: false,
        errorCode: 'INVALID_IMAGE_DATA',
        errorMessage:
          'Data gambar tidak dapat dibaca atau rusak. Silakan pilih file gambar lain.',
      };
    }

    if (byteSize > MAX_IMAGE_BYTES) {
      return {
        valid: false,
        errorCode: 'FILE_TOO_LARGE',
        errorMessage:
          'Ukuran gambar melebihi batas maksimal 5 MB. Kompres atau pilih gambar yang lebih kecil.',
      };
    }
  }

  return { valid: true };
}

export function extractDomainFromUri(uri: string): string {
  try {
    const parsed = new URL(uri);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'sumber-web';
  }
}
