<template>
  <div>
    <h1 class="text-[26px] font-bold tracking-tight">Поиск</h1>

    <UInput
      v-model="q"
      icon="i-lucide-search"
      placeholder="Жильё, учёба, документы…"
      size="lg"
      class="mt-4 w-full"
      :trailing="false"
      autofocus
    >
      <template v-if="q" #trailing>
        <UButton
          variant="link"
          color="neutral"
          icon="i-lucide-x"
          aria-label="Очистить поиск"
          :padded="false"
          @click="q = ''"
        />
      </template>
    </UInput>

    <div class="mt-6">
      <p v-if="!searched" class="text-sm text-stone-400">
        Вопросы переезда и учёбы — ищем по заголовкам и тексту.
      </p>
      <p v-else-if="q.trim().length < 2" class="text-sm text-stone-400">
        Введите минимум 2 символа.
      </p>

      <ErrorState v-else-if="error" @retry="runSearch()" />

      <div v-else-if="pending && items.length === 0" aria-label="Поиск…">
        <div v-for="i in 3" :key="i" class="border-b border-stone-100 px-1 py-5 last:border-0">
          <USkeleton class="h-3 w-28" />
          <USkeleton class="mt-2.5 h-5 w-2/3" />
          <USkeleton class="mt-2 h-4 w-full" />
        </div>
      </div>

      <EmptyState
        v-else-if="searched && items.length === 0"
        icon="i-lucide-search-x"
        title="Ничего не нашлось"
        description="Попробуйте другие слова — например, «общежитие» или «ВНЖ»."
      />

      <template v-else-if="items.length > 0">
        <p class="mb-2 text-sm text-stone-500">Найдено: {{ total }}</p>
        <div class="divide-y divide-stone-100 rounded-2xl bg-white px-4 ring-1 ring-stone-200/70 sm:px-5">
          <ContentCard v-for="item in items" :key="item.id" :item="item" />
        </div>
        <div v-if="items.length < total" class="mt-5 text-center">
          <UButton variant="soft" color="neutral" :loading="loadingMore" @click="loadMore">
            Показать ещё
          </UButton>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ContentItem, Paged } from '~/types/api';

definePageMeta({ layout: 'default' });

const auth = useAuthStore();
const { call } = useApi();

const route = useRoute();
const initialQ = typeof route.query.q === 'string' ? route.query.q : '';
const q = ref(initialQ);
const debounced = ref(initialQ.trim());
const items = ref<ContentItem[]>([]);
const total = ref(0);
const searched = ref(false);
const pending = ref(false);
const error = ref(false);
const loadingMore = ref(false);

let timer: ReturnType<typeof setTimeout> | null = null;
watch(q, (v) => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    debounced.value = v.trim();
  }, 400);
});

watch(debounced, () => {
  items.value = [];
  total.value = 0;
  error.value = false;
  if (debounced.value.length < 2) {
    searched.value = debounced.value.length > 0;
    pending.value = false;
    return;
  }
  runSearch();
});

async function runSearch() {
  await auth.init();
  if (!auth.isAuthenticated) {
    await navigateTo('/login');
    return;
  }
  if (debounced.value.length < 2) return;
  pending.value = true;
  error.value = false;
  searched.value = true;
  try {
    const res = await call<Paged<ContentItem>>(
      `/content/search?${new URLSearchParams({ q: debounced.value, limit: '20', offset: '0' })}`,
    );
    items.value = res.items;
    total.value = res.total;
  } catch {
    error.value = true;
  } finally {
    pending.value = false;
  }
}

async function loadMore() {
  loadingMore.value = true;
  try {
    const res = await call<Paged<ContentItem>>(
      `/content/search?${new URLSearchParams({ q: debounced.value, limit: '20', offset: String(items.value.length) })}`,
    );
    items.value = [...items.value, ...res.items];
    total.value = res.total;
  } finally {
    loadingMore.value = false;
  }
}


if (debounced.value.length >= 2) runSearch();
</script>
