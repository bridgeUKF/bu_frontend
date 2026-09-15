import type { RoleName, UserRecord } from '~/types/api';
import { rolesFromToken } from '~/types/api';


export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null);
  const user = ref<UserRecord | null>(null);
  const initialized = ref(false);

  const isAuthenticated = computed(() => !!accessToken.value);
  const roles = computed<RoleName[]>(() => rolesFromToken(accessToken.value));
  const canModerate = computed(() => roles.value.includes('MODERATOR') || roles.value.includes('ADMIN'));
  const isAdmin = computed(() => roles.value.includes('ADMIN'));

  function setAccessToken(token: string | null) {
    accessToken.value = token;
  }

  function setUser(u: UserRecord | null) {
    user.value = u;
  }

  function clear() {
    accessToken.value = null;
    user.value = null;
  }

  async function login(email: string, password: string) {
    const { call } = useApi();
    const res = await call<{ accessToken: string; user: UserRecord }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAccessToken(res.accessToken);
    setUser(res.user);
    return res.user;
  }

  async function register(data: { email: string; password: string; firstName: string; lastName: string }) {
    const { call } = useApi();
    return await call<UserRecord>('/auth/register', { method: 'POST', body: data });
  }

  async function fetchMe() {
    const { call } = useApi();
    const me = await call<UserRecord>('/auth/me');
    setUser(me);
    return me;
  }

  
  let initPromise: Promise<void> | null = null;

  async function init(): Promise<void> {
    if (!import.meta.client || initialized.value) return initPromise ?? undefined;
    if (!initPromise) {
      initPromise = (async () => {
        if (!accessToken.value) {
          try {
            const config = useRuntimeConfig();
            const res = await $fetch<{ accessToken: string }>(
              `${config.public.apiBase as string}/auth/refresh`,
              { method: 'POST', credentials: 'include' },
            );
            if (res?.accessToken) {
              setAccessToken(res.accessToken);
              await fetchMe().catch(() => clear());
            }
          } catch {
            
          }
        }
        initialized.value = true;
      })();
    }
    return initPromise;
  }

  async function logout() {
    const { call } = useApi();
    try {
      await call('/auth/logout', { method: 'POST' });
    } catch {
      
    }
    clear();
    useNotificationsStore().clear();
  }

  async function logoutAll(): Promise<number> {
    const { call } = useApi();
    const res = await call<{ revoked: number }>('/auth/logout-all', { method: 'POST' });
    clear();
    useNotificationsStore().clear();
    return res.revoked;
  }

  return {
    accessToken, user, initialized, isAuthenticated,
    roles, canModerate, isAdmin,
    setAccessToken, setUser, clear, login, register, fetchMe, init, logout, logoutAll,
  };
});
