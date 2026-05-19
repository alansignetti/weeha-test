const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export class FetcherError extends Error {
  constructor(public readonly status: number, public readonly body: unknown) {
    super(
      typeof body === "object" && body && "message" in body
        ? Array.isArray((body as { message: unknown }).message)
          ? ((body as { message: string[] }).message).join(", ")
          : String((body as { message: unknown }).message)
        : `Request failed (${status})`,
    );
  }
}

type RequestOptions = {
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
};

export namespace Fetcher {
  async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
    const url = new URL(`${API_BASE}${path}`);
    for (const [key, value] of Object.entries(opts.query ?? {})) {
      if (value === undefined) continue;
      url.searchParams.set(key, String(value));
    }
    const res = await fetch(url.toString(), {
      method,
      headers: opts.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : undefined;
    if (!res.ok) throw new FetcherError(res.status, body);
    return body as T;
  }

  export const get = <T>(path: string, opts?: RequestOptions) => request<T>("GET", path, opts);
  export const post = <T>(path: string, body?: unknown) => request<T>("POST", path, { body });
  export const del = <T>(path: string) => request<T>("DELETE", path);
}
