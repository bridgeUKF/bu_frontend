
export function useHealth() {
  const config = useRuntimeConfig();
  const apiBase = config.public.apiBase as string;
  const status = ref<'unknown' | 'ok' | 'down'>('unknown');

  async function check() {
    try {
      const res = await $fetch<{ status: string }>(`${apiBase}/health`);
      status.value = res?.status === 'ok' ? 'ok' : 'down';
    } catch {
      status.value = 'down';
    }
    return status.value;
  }

  return { status, check };
}
