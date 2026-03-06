export type ApiError = {
  status: number;
  message: string;
};

const normalizeBaseUrl = (url: string) => url.replace(/\/+$/, "");

export const getApiBaseUrl = () => {
  const url = process.env.EXPO_PUBLIC_API_URL;
  if (!url) return null;
  return normalizeBaseUrl(url);
};

const buildUrl = (path: string) => {
  const base = getApiBaseUrl();
  if (!base) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
};

export async function apiJson<T>(
  path: string,
  options: RequestInit & { accessToken?: string | null } = {},
): Promise<T> {
  const url = buildUrl(path);
  if (!url) {
    throw { status: 0, message: "API_URL_MISSING" } satisfies ApiError;
  }

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (options.accessToken) {
    headers.set("Authorization", `Bearer ${options.accessToken}`);
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message =
      (data && (data.error || data.message)) ? String(data.error || data.message) : "REQUEST_FAILED";
    throw { status: res.status, message } satisfies ApiError;
  }

  return data as T;
}

