/** Small typed client for the public Koby REST API. */
export type KobyClientOptions = { baseUrl?: string; apiKey?: string; timeoutMs?: number; fetch?: typeof fetch };
export type Constraints = {
  free_only?: boolean; commercial_use?: boolean; commercial_use_unconditional?: boolean; execution?: 'local' | 'remote'; platforms?: ('macos' | 'linux' | 'windows' | 'docker' | 'web' | 'ios' | 'android')[]; interfaces?: ('mcp' | 'api' | 'cli' | 'sdk' | 'skill' | 'web')[];
  category?: string; capabilities?: string[]; input_formats?: string[]; output_formats?: string[]; no_account?: boolean; no_api_key?: boolean; open_source?: boolean; licenses?: string[]; verified_within_days?: number; include_unknown?: boolean; include_inactive?: boolean;
};
export type Json = Record<string, unknown>;

export class KobyApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfterSeconds: number | undefined;
  constructor(status: number, code: string, detail: string, retryAfterSeconds?: number) {
    super(detail);
    this.name = 'KobyApiError';
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class KobyClient {
  readonly baseUrl: string;
  readonly #apiKey: string | undefined;
  readonly #timeoutMs: number;
  readonly #fetch: typeof fetch;

  constructor(o: KobyClientOptions = {}) {
    const url = new URL(o.baseUrl ?? 'https://koby.page');
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    // The key must never travel in clear text.
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) throw new Error('KOBY_API_URL must use https (http is accepted for localhost only)');
    this.baseUrl = url.origin;
    this.#apiKey = o.apiKey || undefined;
    this.#timeoutMs = o.timeoutMs ?? 30_000;
    this.#fetch = o.fetch ?? fetch;
  }

  async #request(path: string, body?: unknown): Promise<Json> {
    let res: Response;
    try {
      res = await this.#fetch(`${this.baseUrl}/api/v1${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { accept: 'application/json', 'user-agent': 'koby-mcp/0.1.0', ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(this.#apiKey ? { authorization: `Bearer ${this.#apiKey}` } : {}) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        redirect: 'error',
        signal: AbortSignal.timeout(this.#timeoutMs),
      });
    } catch (e) {
      throw new KobyApiError(0, 'network_error', `Koby could not be reached: ${(e as Error).message}`);
    }
    const json = (await res.json().catch(() => null)) as Json | null;
    if (!res.ok) throw new KobyApiError(res.status, String(json?.code ?? 'http_error'), String(json?.detail ?? `Koby answered ${res.status}`), Number(res.headers.get('retry-after')) || undefined);
    if (!json) throw new KobyApiError(res.status, 'invalid_response', 'Koby returned something that is not JSON');
    return json;
  }

  search(query: string, constraints?: Constraints, limit?: number) {
    return this.#request('/search', { query, ...(constraints ? { constraints } : {}), ...(limit ? { limit } : {}) });
  }
  getTool(slug: string) {
    return this.#request(`/tools/${encodeURIComponent(slug)}`);
  }
  getAlternatives(slug: string) {
    return this.#request(`/tools/${encodeURIComponent(slug)}/alternatives`);
  }
  getIntegration(slug: string) {
    return this.#request(`/tools/${encodeURIComponent(slug)}/integration`);
  }
  compare(slugs: string[], criteria?: string[]) {
    return this.#request('/compare', { slugs, ...(criteria?.length ? { criteria } : {}) });
  }
  changes(o: { since?: string; category?: string; limit?: number } = {}) {
    const q = new URLSearchParams(Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])));
    return this.#request(`/changes${q.size ? `?${q}` : ''}`);
  }
}
