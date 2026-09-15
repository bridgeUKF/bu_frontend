import type { StudentProfile } from '~/types/api';


export function useProfileCache() {
  const profile = useState<StudentProfile | null>('own-profile', () => null);

  const avatarUrl = computed(() => profile.value?.avatarUrl ?? null);

  function clear() {
    profile.value = null;
  }

  async function fetchMine(force = false) {
    const auth = useAuthStore();
    if (!auth.isAuthenticated) {
      clear();
      return null;
    }
    if (profile.value && !force) return profile.value;
    const { raw } = useApi();
    try {
      const p = await raw<StudentProfile>('/profile/me');
      profile.value = p;
      return p;
    } catch (err) {
      if ((err as { statusCode?: number })?.statusCode === 404) {
        profile.value = null;
        return null;
      }
      throw err;
    }
  }

  function set(p: StudentProfile | null) {
    profile.value = p;
  }

  return { profile, avatarUrl, clear, fetchMine, set };
}
