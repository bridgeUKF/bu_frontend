<template>
  <div>
    <div class="flex items-end justify-between gap-3">
      <div>
        <h1 class="text-[26px] font-bold tracking-tight">Уведомления</h1>
        <p v-if="unread > 0" class="mt-0.5 text-sm text-stone-500">Непрочитанных: {{ unread }}</p>
      </div>
      <UButton
        v-if="unread > 0"
        variant="soft"
        color="neutral"
        size="sm"
        icon="i-lucide-check-check"
        :loading="allBusy"
        @click="readAll"
      >
        Прочитать все
      </UButton>
    </div>

    <div class="mt-5">
      <ErrorState v-if="error" @retry="reload()" />

      <div v-else-if="pending && store.items.length === 0" aria-label="Загрузка уведомлений">
        <div v-for="i in 4" :key="i" class="flex gap-3 px-4 py-3.5">
          <USkeleton class="h-2 w-2 rounded-full" />
          <div class="flex-1">
            <USkeleton class="h-4 w-2/3" />
            <USkeleton class="mt-2 h-3 w-full" />
          </div>
        </div>
      </div>

      <EmptyState
        v-else-if="store.items.length === 0"
        icon="i-lucide-bell"
        title="Пока тихо"
        description="Когда рассмотрят вашу жалобу или произойдёт важное — напишем сюда."
      />

      <div v-else class="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200/70">
        <NotificationItem
          v-for="n in store.items"
          :key="n.id"
          :notification="n"
          @open="openNotification"
        />
      </div>

      <div v-if="store.items.length > 0 && store.items.length < store.total" class="mt-5 text-center">
        <UButton variant="soft" color="neutral" :loading="moreBusy" @click="loadMore">Показать ещё</UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Paged } from '~/types/api';
import type { NotificationItem as N } from '~/types/api';
import { apiErrorMessage } from '~/types/api';

definePageMeta({ layout: 'default' });

const auth = useAuthStore();
const store = useNotificationsStore();
const { call } = useApi();
const toast = useToast();

const moreBusy = ref(false);
const allBusy = ref(false);
const unread = computed(() => store.unreadCount);

const { pending, error } = await useAsyncData('notifications-page', async () => {
  await auth.init();
  if (!auth.isAuthenticated) {
    await navigateTo('/login');
    return null;
  }
  await store.fetch(30);
  return true;
}, { server: false });

async function reload() {
  await store.fetch(30);
}

async function loadMore() {
  moreBusy.value = true;
  try {
    const res = await call<Paged<N>>(
      `/notifications?${new URLSearchParams({ limit: '30', offset: String(store.items.length) })}`,
    );
    store.items = [...store.items, ...res.items];
    store.total = res.total;
  } finally {
    moreBusy.value = false;
  }
}

async function readAll() {
  allBusy.value = true;
  try {
    const n = await store.markAllRead();
    toast.add({ title: n > 0 ? `Прочитано: ${n}` : 'Всё уже прочитано', color: 'success' });
  } catch (err) {
    toast.add({ title: apiErrorMessage(err), color: 'error' });
  } finally {
    allBusy.value = false;
  }
}

async function openNotification(n: N) {
  try {
    if (!n.readAt) await store.markRead(n.id);
  } catch {
    
  }
  if (n.link) {
    
    if (n.link.startsWith('/reports')) await navigateTo('/moderation');
    else await navigateTo(n.link);
  }
}
</script>
