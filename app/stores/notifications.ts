import type { NotificationItem, Paged } from '~/types/api';


export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref<NotificationItem[]>([]);
  const total = ref(0);
  const loaded = ref(false);

  const unreadCount = computed(() => items.value.filter((n) => !n.readAt).length);

  function clear() {
    items.value = [];
    total.value = 0;
    loaded.value = false;
  }

  async function fetch(limit = 30) {
    const { call } = useApi();
    const auth = useAuthStore();
    if (!auth.isAuthenticated) {
      clear();
      return;
    }
    const res = await call<Paged<NotificationItem>>(
      `/notifications?${new URLSearchParams({ limit: String(limit), offset: '0' })}`,
    );
    items.value = res.items;
    total.value = res.total;
    loaded.value = true;
  }

  async function markRead(id: string) {
    const { call } = useApi();
    const updated = await call<NotificationItem>(`/notifications/${id}/read`, { method: 'PATCH' });
    const i = items.value.findIndex((n) => n.id === id);
    if (i >= 0) items.value[i] = updated;
    return updated;
  }

  async function markAllRead() {
    const { call } = useApi();
    const res = await call<{ read: number }>('/notifications/read-all', { method: 'PATCH' });
    items.value = items.value.map((n) => (n.readAt ? n : { ...n, readAt: new Date().toISOString() }));
    return res.read;
  }

  return { items, total, loaded, unreadCount, clear, fetch, markRead, markAllRead };
});
