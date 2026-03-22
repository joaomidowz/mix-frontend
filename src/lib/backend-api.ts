const BACKEND_API_BASE_URL = "http://127.0.0.1:8080/api/v1";
export const BACKEND_PUBLIC_EVENTS_URL = "http://127.0.0.1:8080/api/v1/events";

export function getBackendApiUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${BACKEND_API_BASE_URL}${normalizedPath}`;
}

export async function fetchBackendJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(getBackendApiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Backend request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchBackendJsonOrDefault<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  try {
    return await fetchBackendJson<T>(path, init);
  } catch {
    return fallback;
  }
}
