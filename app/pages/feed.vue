<template>
  <div>
    
    <p class="text-[13px] font-medium text-stone-400">
      {{ todayLine }}
    </p>
    <div class="mt-1 flex items-end justify-between gap-3">
      <h1 class="text-[30px] font-bold leading-tight tracking-tight">
        Привет{{ firstName ? `, ${firstName}` : '' }}!
      </h1>
      <UButton to="/content/new" icon="i-lucide-pen-line" color="primary" class="shrink-0">
        Поделиться
      </UButton>
    </div>
    <p class="mt-1 text-sm text-stone-500">Что сегодня нужно? Вот свежее в сообществе.</p>

    
    <div class="scrollbar-none -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Быстрые темы">
      <NuxtLink
        v-for="topic in topics"
        :key="topic.query"
        :to="`/search?q=${encodeURIComponent(topic.query)}`"
        class="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13px] font-medium text-stone-600 ring-1 ring-stone-200 transition-colors hover:text-stone-900 hover:ring-stone-300"
      >
        <UIcon :name="topic.icon" class="h-4 w-4 text-brand-600" />
        {{ topic.label }}
      </NuxtLink>
    </div>

    <div class="mt-6 flex gap-1 border-b border-stone-200" role="tablist" aria-label="Фильтр по типу">
      <button
        v-for="opt in kindOptions"
        :key="opt.value"
        type="button"
        role="tab"
        :aria-selected="kind === opt.value"
        class="relative px-3 py-2 text-sm transition-colors"
        :class="kind === opt.value ? 'font-semibold text-stone-900' : 'font-medium text-stone-400 hover:text-stone-600'"
        @click="kind = opt.value"
      >
        {{ opt.label }}
        <span
          v-if="kind === opt.value"
          class="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500"
        />
      </button>
    </div>

    <ErrorState v-if="error" @retry="refresh()" />

    <div v-else-if="pending && items.length === 0" aria-label="Загрузка главной">
      <div v-for="i in 3" :key="i" class="border-b border-stone-100 px-1 py-5 last:border-0">
        <USkeleton class="h-3 w-32" />
        <USkeleton class="mt-2.5 h-5 w-3/4" />
        <USkeleton class="mt-2 h-4 w-full" />
        <USkeleton class="mt-1 h-4 w-2/3" />
      </div>
    </div>

    <EmptyState
      v-else-if="items.length === 0"
      icon="i-lucide-coffee"
      title="Пока тихо"
      :description="kind === 'ALL'
        ? 'Никто ещё ничего не рассказал — станьте первым, поделитесь опытом.'
        : 'В этой рубрике пока пусто. Загляните позже.'"
    >
      <template #action>
        <UButton to="/content/new" icon="i-lucide-pen-line" color="primary">Поделиться опытом</UButton>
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
</template>

<script setup lang="ts">
import type { ContentItem, ContentKind, Paged } from '~/types/api';

definePageMeta({ layout: 'default' });

const auth = useAuthStore();
const { call } = useApi();

const topics = [
  { label: 'Жильё', query: 'жильё', icon: 'i-lucide-house' },
  { label: 'Учёба', query: 'учёба', icon: 'i-lucide-graduation-cap' },
  { label: 'Документы', query: 'документы', icon: 'i-lucide-file-text' },
  { label: 'Транспорт', query: 'транспорт', icon: 'i-lucide-bus' },
  { label: 'Город и быт', query: 'город', icon: 'i-lucide-shopping-basket' },
  { label: 'Язык', query: 'язык', icon: 'i-lucide-languages' },
];

const firstName = computed(() => auth.user?.firstName ?? '');
const todayLine = computed(() => {
  const s = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
});

const kind = ref<'ALL' | ContentKind>('ALL');
const kindOptions = [
  { label: 'Всё', value: 'ALL' },
  { label: 'Статьи', value: 'ARTICLE' },
  { label: 'Гайды', value: 'GUIDE' },
  { label: 'Заметки', value: 'NOTE' },
] as const;

const limit = 20;
const items = ref<ContentItem[]>([]);
const total = ref(0);
const loadingMore = ref(false);

async function loadPage(offset: number) {
  const query: Record<string, string> = { limit: String(limit), offset: String(offset) };
  if (kind.value !== 'ALL') query.kind = kind.value;
  return await call<Paged<ContentItem>>(`/content?${new URLSearchParams(query)}`);
}

const { pending, error, refresh } = await useAsyncData(
  'feed',
  async () => {
    await auth.init();
    if (!auth.isAuthenticated) {
      await navigateTo('/login');
      return null;
    }
    if (!auth.user) await auth.fetchMe().catch(() => {});
    const res = await loadPage(0);
    items.value = res.items;
    total.value = res.total;
    return res;
  },
  { watch: [kind], server: false },
);

async function loadMore() {
  loadingMore.value = true;
  try {
    const res = await loadPage(items.value.length);
    items.value = [...items.value, ...res.items];
    total.value = res.total;
  } finally {
    loadingMore.value = false;
  }
}
</script>
