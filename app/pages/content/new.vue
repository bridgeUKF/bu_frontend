<template>
  <div>
    <UButton to="/feed" variant="ghost" color="neutral" icon="i-lucide-arrow-left" size="sm" class="-ml-2">
      Главная
    </UButton>
    <h1 class="mt-2 text-[26px] font-bold tracking-tight">Поделиться</h1>
    <p class="mt-1 text-sm text-stone-500">Расскажите об учёбе, переезде или жизни — сначала сохранится как черновик.</p>

    <div
      v-if="restorable"
      class="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-3.5 ring-1 ring-stone-200/70"
    >
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold">Найден несохранённый черновик</p>
        <p class="truncate text-[13px] text-stone-500">{{ restorable.title || 'Без заголовка' }}</p>
      </div>
      <UButton size="sm" color="primary" @click="restoreDraft">Восстановить</UButton>
      <UButton size="sm" variant="ghost" color="neutral" @click="discardDraft">Отклонить</UButton>
    </div>

    <form class="mt-6 space-y-4" novalidate @submit.prevent="onSubmit">
      <UFormField label="Тип" name="kind">
        <USelect v-model="form.kind" :items="kindOptions" value-key="value" class="w-full sm:w-64" />
      </UFormField>
      <UFormField label="Заголовок" name="title" :error="touched.title && !form.title.trim() ? 'Заполните поле' : undefined">
        <UInput v-model="form.title" placeholder="О чём расскажете?" size="lg" class="w-full" @blur="touched.title = true" />
      </UFormField>
      <UFormField label="Текст" name="body" :error="touched.body && !form.body.trim() ? 'Заполните поле' : undefined">
        <ContentEditor v-model="form.body" @blur="touched.body = true" />
      </UFormField>
      <p v-if="submitError" class="text-sm text-red-600" role="alert">{{ submitError }}</p>
      <div class="flex items-center gap-2">
        <UButton type="submit" color="primary" :loading="loading">Сохранить</UButton>
        <UButton variant="ghost" color="neutral" to="/feed">Отмена</UButton>
        <span class="flex-1" />
        <span class="text-xs text-stone-400">Черновик сохраняется автоматически</span>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { ContentItem, ContentKind } from '~/types/api';
import { apiErrorMessage, kindLabel } from '~/types/api';
import {
  DRAFT_NEW_KEY,
  clearDraft,
  hasUsableDraft,
  loadDraft,
  saveDraft,
} from '~/utils/draft';
import type { DraftData } from '~/utils/draft';

definePageMeta({ layout: 'default' });

const auth = useAuthStore();
const { call } = useApi();
const toast = useToast();

if (import.meta.client) {
  await auth.init();
  if (!auth.isAuthenticated) await navigateTo('/login');
}

const form = reactive<{ kind: ContentKind; title: string; body: string }>({
  kind: 'ARTICLE',
  title: '',
  body: '',
});
const touched = reactive({ title: false, body: false });
const loading = ref(false);
const submitError = ref('');
const restorable = ref<DraftData | null>(null);

const kindOptions: { label: string; value: ContentKind }[] = (['ARTICLE', 'GUIDE', 'NOTE'] as ContentKind[]).map(
  (k) => ({ label: kindLabel(k), value: k }),
);

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

onMounted(() => {
  const s = storage();
  if (!s) return;
  const saved = loadDraft(s, DRAFT_NEW_KEY);
  if (saved && hasUsableDraft(saved)) restorable.value = saved;
});

function restoreDraft() {
  if (!restorable.value) return;
  form.kind = restorable.value.kind;
  form.title = restorable.value.title;
  form.body = restorable.value.body;
  restorable.value = null;
}

function discardDraft() {
  const s = storage();
  if (s) clearDraft(s, DRAFT_NEW_KEY);
  restorable.value = null;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
watch(
  () => ({ kind: form.kind, title: form.title, body: form.body }),
  (v) => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const s = storage();
      if (!s) return;
      if (hasUsableDraft(v)) saveDraft(s, DRAFT_NEW_KEY, v);
      else clearDraft(s, DRAFT_NEW_KEY);
    }, 800);
  },
  { deep: true },
);

async function onSubmit() {
  touched.title = touched.body = true;
  if (!form.title.trim() || !form.body.trim()) return;
  loading.value = true;
  submitError.value = '';
  try {
    const created = await call<ContentItem>('/content', {
      method: 'POST',
      body: { kind: form.kind, title: form.title.trim(), body: form.body.trim() },
    });
    const s = storage();
    if (s) clearDraft(s, DRAFT_NEW_KEY);
    toast.add({ title: 'Черновик сохранён', color: 'success' });
    await navigateTo(`/content/${created.id}`);
  } catch (err) {
    submitError.value = apiErrorMessage(err, 'Не удалось сохранить');
  } finally {
    loading.value = false;
  }
}
</script>
