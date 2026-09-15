<template>
  <div>
    <UButton :to="`/content/${id}`" variant="ghost" color="neutral" icon="i-lucide-arrow-left" size="sm" class="-ml-2">
      К записи
    </UButton>

    <ErrorState v-if="loadError" @retry="refresh()" />
    <div v-else-if="pending" aria-label="Загрузка">
      <USkeleton class="mt-4 h-8 w-2/3" />
      <USkeleton class="mt-4 h-40 w-full" />
    </div>

    <template v-else-if="form">
      <h1 class="mt-2 text-[26px] font-bold tracking-tight">Редактировать</h1>
      <form class="mt-6 space-y-4" novalidate @submit.prevent="onSubmit">
        <UFormField label="Заголовок" name="title" :error="touched.title && !form.title.trim() ? 'Заполните поле' : undefined">
          <UInput v-model="form.title" size="lg" class="w-full" @blur="touched.title = true" />
        </UFormField>
        <UFormField label="Текст" name="body" :error="touched.body && !form.body.trim() ? 'Заполните поле' : undefined">
          <ContentEditor v-model="form.body" @blur="touched.body = true" />
        </UFormField>
        <p v-if="submitError" class="text-sm text-red-600" role="alert">{{ submitError }}</p>
        <div class="flex gap-2">
          <UButton type="submit" color="primary" :loading="loading">Сохранить</UButton>
          <UButton variant="ghost" color="neutral" :to="`/content/${id}`">Отмена</UButton>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ContentItem } from '~/types/api';
import { apiErrorMessage } from '~/types/api';

definePageMeta({ layout: 'default' });

const route = useRoute();
const auth = useAuthStore();
const { call } = useApi();
const toast = useToast();
const id = route.params.id as string;

const form = ref<{ title: string; body: string } | null>(null);
const touched = reactive({ title: false, body: false });
const loading = ref(false);
const submitError = ref('');

const { pending, error: loadError, refresh } = await useAsyncData(`content-edit-${id}`, async () => {
  await auth.init();
  if (!auth.isAuthenticated) {
    await navigateTo('/login');
    return null;
  }
  if (!auth.user) await auth.fetchMe().catch(() => {});
  const item = await call<ContentItem>(`/content/${id}`);
  const mine = !!auth.user && item.authorId === auth.user.id;
  if (!mine && !auth.canModerate) {
    toast.add({ title: 'У вас нет доступа к этому действию.', color: 'error' });
    await navigateTo(`/content/${id}`);
    return null;
  }
  form.value = { title: item.title, body: item.body };
  return item;
}, { server: false });

async function onSubmit() {
  if (!form.value) return;
  touched.title = touched.body = true;
  if (!form.value.title.trim() || !form.value.body.trim()) return;
  loading.value = true;
  submitError.value = '';
  try {
    await call<ContentItem>(`/content/${id}`, {
      method: 'PATCH',
      body: { title: form.value.title.trim(), body: form.value.body.trim() },
    });
    toast.add({ title: 'Сохранено', color: 'success' });
    await navigateTo(`/content/${id}`);
  } catch (err) {
    submitError.value = apiErrorMessage(err, 'Не удалось сохранить');
  } finally {
    loading.value = false;
  }
}
</script>
