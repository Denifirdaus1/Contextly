import "server-only";

export type ContextChunk = {
  sourceId: string;
  chunkIndex: number;
  content: string;
  tokenCount: number;
};

const MAX_CHARS = 1400;

export function chunkContextSource(sourceId: string, content: string): ContextChunk[] {
  const paragraphs = content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const chunks: ContextChunk[] = [];
  let buffer = "";

  for (const paragraph of paragraphs.length > 0 ? paragraphs : [content.trim()]) {
    if (!buffer) {
      buffer = paragraph;
      continue;
    }

    if (`${buffer}\n\n${paragraph}`.length <= MAX_CHARS) {
      buffer = `${buffer}\n\n${paragraph}`;
    } else {
      pushChunk(chunks, sourceId, buffer);
      buffer = paragraph;
    }
  }

  if (buffer.trim()) {
    pushChunk(chunks, sourceId, buffer);
  }

  return chunks;
}

function pushChunk(chunks: ContextChunk[], sourceId: string, content: string) {
  chunks.push({
    sourceId,
    chunkIndex: chunks.filter((chunk) => chunk.sourceId === sourceId).length,
    content,
    tokenCount: estimateTokenCount(content),
  });
}

function estimateTokenCount(content: string) {
  return Math.max(1, Math.ceil(content.length / 4));
}
