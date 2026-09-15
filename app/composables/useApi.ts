



let refreshInFlight: Promise<unknown> | null = null;

async function doRefresh(apiBase: string): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = $fetch(`${apiBase}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .catch(() => null)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  const res = (await refreshInFlight) as { accessToken?: string } | null;
  if (res?.accessToken) {
    useAuthStore().setAccessToken(res.accessToken);
    return true;
  }
  return false;
}

export function useApi() {
  const config = useRuntimeConfig();
  const apiBase = config.public.apiBase as string;
  const auth = useAuthStore();

  async function raw<T>(path: string, opts: Record<string, unknown> = {}): Promise<T> {
    const headers = new Headers();
    const optHeaders = opts.headers as Record<string, string> | undefined;
    if (optHeaders) {
      for (const [k, v] of Object.entries(optHeaders)) headers.set(k, v);
    }
    if (auth.accessToken) headers.set('Authorization', `Bearer ${auth.accessToken}`);
    if (opts.body !== undefined && !(opts.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return await $fetch<T>(`${apiBase}${path}`, {
      ...opts,
      headers,
      credentials: 'include',
    });
  }

  
  async function call<T>(path: string, opts: Record<string, unknown> = {}): Promise<T> {
    try {
      return await raw<T>(path, opts);
    } catch (err) {
      const status = (err as { status?: number; statusCode?: number })?.status
        ?? (err as { statusCode?: number })?.statusCode;
      if (status !== 401) throw err;
      const ok = await doRefresh(apiBase);
      if (!ok) {
        auth.clear();
        if (import.meta.client && !window.location.pathname.startsWith('/login')) {
          await navigateTo('/login');
        }
        throw err;
      }
      return await raw<T>(path, opts);
    }
  }

  return { call, raw, apiBase };
}
