export const CONTEXTLY_SOURCE_BUCKET = "contextly-sources";

export const CONTEXTLY_CONTEXT_FILE_ACCEPT =
  ".txt,.md,.pdf,.png,.jpg,.jpeg,.webp,text/plain,text/markdown,application/pdf,image/png,image/jpeg,image/webp";
export const MAX_CONTEXT_FILES = 10;

export type ContextSourceType = "text_file" | "markdown_file" | "pdf_file" | "image_file";
export type ContextSourceModality = "text" | "markdown" | "pdf" | "image";
export type ContextProcessingStrategy = "text_direct" | "model_pdf" | "model_vision";

export type ResolvedContextFile = {
  sourceType: ContextSourceType;
  modality: ContextSourceModality;
  processingStrategy: ContextProcessingStrategy;
  mediaType: string;
  maxSizeBytes: number;
};

const MAX_TEXT_BYTES = 2_000_000;
const MAX_MODEL_FILE_BYTES = 25_000_000;

const SUPPORTED_FILE_TYPES: Array<ResolvedContextFile & { extensions: string[]; mediaTypes: string[] }> = [
  {
    sourceType: "text_file",
    modality: "text",
    processingStrategy: "text_direct",
    mediaType: "text/plain",
    maxSizeBytes: MAX_TEXT_BYTES,
    extensions: [".txt"],
    mediaTypes: ["text/plain"],
  },
  {
    sourceType: "markdown_file",
    modality: "markdown",
    processingStrategy: "text_direct",
    mediaType: "text/markdown",
    maxSizeBytes: MAX_TEXT_BYTES,
    extensions: [".md", ".markdown"],
    mediaTypes: ["text/markdown", "text/x-markdown"],
  },
  {
    sourceType: "pdf_file",
    modality: "pdf",
    processingStrategy: "model_pdf",
    mediaType: "application/pdf",
    maxSizeBytes: MAX_MODEL_FILE_BYTES,
    extensions: [".pdf"],
    mediaTypes: ["application/pdf"],
  },
  {
    sourceType: "image_file",
    modality: "image",
    processingStrategy: "model_vision",
    mediaType: "image/png",
    maxSizeBytes: MAX_MODEL_FILE_BYTES,
    extensions: [".png"],
    mediaTypes: ["image/png"],
  },
  {
    sourceType: "image_file",
    modality: "image",
    processingStrategy: "model_vision",
    mediaType: "image/jpeg",
    maxSizeBytes: MAX_MODEL_FILE_BYTES,
    extensions: [".jpg", ".jpeg"],
    mediaTypes: ["image/jpeg", "image/jpg"],
  },
  {
    sourceType: "image_file",
    modality: "image",
    processingStrategy: "model_vision",
    mediaType: "image/webp",
    maxSizeBytes: MAX_MODEL_FILE_BYTES,
    extensions: [".webp"],
    mediaTypes: ["image/webp"],
  },
];

export function resolveContextFile(input: { name: string; type?: string; size: number }): ResolvedContextFile {
  const fileName = input.name.toLowerCase();
  const mediaType = normalizeMediaType(input.type);
  const match = SUPPORTED_FILE_TYPES.find(
    (candidate) =>
      candidate.extensions.some((extension) => fileName.endsWith(extension)) ||
      (mediaType ? candidate.mediaTypes.includes(mediaType) : false),
  );

  if (!match) {
    throw new Error("Contextly supports .txt, .md, .pdf, .png, .jpg, .jpeg, and .webp uploads.");
  }

  if (input.size > match.maxSizeBytes) {
    const maxMb = Math.floor(match.maxSizeBytes / 1_000_000);
    throw new Error(`File is too large for this development pipeline. Maximum size is ${maxMb} MB.`);
  }

  return {
    sourceType: match.sourceType,
    modality: match.modality,
    processingStrategy: match.processingStrategy,
    mediaType: match.mediaType,
    maxSizeBytes: match.maxSizeBytes,
  };
}

export function estimateTextTokens(text: string) {
  const normalized = text.trim();
  if (!normalized) {
    return 0;
  }

  return Math.max(1, Math.ceil(normalized.length / 4));
}

export function estimateSourceTokens(input: { modality: ContextSourceModality; sizeBytes: number; text?: string | null }) {
  if (input.text) {
    return estimateTextTokens(input.text);
  }

  if (input.modality === "image") {
    return Math.max(1_000, Math.ceil(input.sizeBytes / 2_048));
  }

  if (input.modality === "pdf") {
    return Math.max(1_500, Math.ceil(input.sizeBytes / 120));
  }

  return Math.max(1, Math.ceil(input.sizeBytes / 4));
}

export function sanitizeStorageFileName(fileName: string) {
  const clean = fileName
    .trim()
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .replace(/-+/g, "-")
    .slice(0, 120);

  return clean || "context-source";
}

function normalizeMediaType(mediaType?: string) {
  const normalized = mediaType?.trim().toLowerCase();

  if (!normalized || normalized === "application/octet-stream") {
    return "";
  }

  return normalized === "image/jpg" ? "image/jpeg" : normalized;
}
