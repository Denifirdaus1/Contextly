export const DEFAULT_AUTH_NEXT_PATH = "/onboarding";

export function normalizeNextPath(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  return value;
}

export function getRequestOrigin(request: Request) {
  const requestUrl = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");

  if (forwardedHost) {
    return `${forwardedProto || "https"}://${forwardedHost}`;
  }

  return requestUrl.origin;
}

export function buildAuthCallbackUrl(request: Request, nextPath = DEFAULT_AUTH_NEXT_PATH) {
  const callbackUrl = new URL("/auth/callback", getRequestOrigin(request));
  callbackUrl.searchParams.set("next", normalizeNextPath(nextPath, DEFAULT_AUTH_NEXT_PATH));

  return callbackUrl.toString();
}
