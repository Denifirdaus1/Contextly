export function createSessionTitle(prompt: string) {
  const normalized = prompt.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "Untitled session";
  }

  return normalized.length > 64 ? `${normalized.slice(0, 61)}...` : normalized;
}
