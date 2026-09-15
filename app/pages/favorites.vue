<template>
  <div>
    <h1 class="text-[26px] font-bold tracking-tight">Избранное</h1>
    <p v-if="total > 0" class="mt-0.5 text-sm text-stone-500">Всё полезное в одном месте</p>

    <div class="mt-5">
      <ErrorState v-if="error" @retry="refresh()" />

      <div v-else-if="pending && items.length === 0" aria-label="Загрузка избранного">
        <div v-for="i in 3" :key="i" class="border-b border-stone-100 px-1 py-5 last:border-0">
          <USkeleton class="h-3 w-28" />
          <USkeleton class="mt-2.5 h-5 w-2/3" />
          <USkeleton class="mt-2 h-4 w-full" />
        </div>
      </div>

      <EmptyState
        v-else-if="items.length === 0"
        icon="i-lucide-bookmark"
        title="Пока пусто"
        description="Всё полезное — в один тап по закладке. Сохранённое ждёт здесь."
      >
        <template #action>
          <UButton to="/feed" color="primary">На главную</UButton>
        </template>
      </EmptyState>

      <div v-else class="divide-y divide-stone-100 rounded-2xl bg-white px-4 ring-1 ring-stone-200/70 sm:px-5">
        <ContentCard v-for="item in items" :key="item.id" :item="item" />
      </div>

      <div v-if="items.length > 0 && items.length < total" class="mt-5 text-center">
        <UButton variant="soft" color="neutral" :loading="loadingMore" @click="loadMore">
          Показать ещё
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ContentItem, Paged } from '~/types/api';

definePageMeta({ layout: 'default' });

const auth = useAuthStore();
const { call } = useApi();

const items = ref<ContentItem[]>([]);
const total = ref(0);
const loadingMore = ref(false);

const { pending, error, refresh } = await useAsyncData('favorites', async () => {
  await auth.init();
  if (!auth.isAuthenticated) {
    await navigateTo('/login');
    return null;
  }
  const res = await call<Paged<ContentItem>>('/content/favorites/mine?limit=20&offset=0');
  items.value = res.items;
  total.value = res.total;
  return res;
}, { server: false });

async function loadMore() {
  loadingMore.value = true;
  try {
    const res = await call<Paged<ContentItem>>(
      `/content/favorites/mine?limit=20&offset=${items.value.length}`,
    );
    items.value = [...items.value, ...res.items];
    total.value = res.total;
  } finally {
    loadingMore.value = false;
  }
}
</script>
