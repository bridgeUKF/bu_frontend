<template>
  <div>
    <UButton to="/feed" variant="ghost" color="neutral" icon="i-lucide-arrow-left" size="sm" class="-ml-2">
      Главная
    </UButton>

    <ErrorState v-if="loadError" @retry="refresh()" />

    <div v-else-if="pending && !item" aria-label="Загрузка записи">
      <USkeleton class="mt-4 h-3 w-40" />
      <USkeleton class="mt-3 h-8 w-4/5" />
      <USkeleton class="mt-4 h-4 w-full" />
      <USkeleton class="mt-2 h-4 w-full" />
      <USkeleton class="mt-2 h-4 w-2/3" />
    </div>

    <article v-else-if="item" class="mt-3">
      <div class="flex flex-wrap items-center gap-2 text-[12px] font-medium text-stone-400">
        <span class="uppercase tracking-wide">{{ kindLabel(item.kind) }}</span>
        <span aria-hidden="true">·</span>
        <time :datetime="item.createdAt">{{ formatDate(item.createdAt) }}</time>
        <NuxtLink
          v-if="!isAuthor"
          :to="`/profile/${item.authorId}`"
          class="inline-flex items-center gap-1 font-semibold text-stone-500 underline-offset-4 hover:text-stone-800 hover:underline"
        >
          Профиль автора
          <UIcon name="i-lucide-arrow-right" class="h-3.5 w-3.5" />
        </NuxtLink>
        <span
          v-if="item.status !== 'PUBLISHED'"
          class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
          :class="item.status === 'DRAFT' ? 'bg-stone-100 text-stone-500' : 'bg-amber-50 text-amber-700'"
        >
          {{ statusLabel(item.status) }}
        </span>
      </div>

      <h1 class="mt-2 text-[30px] font-bold leading-[1.15] tracking-tight">{{ item.title }}</h1>

      <img
        v-if="item.coverUrl"
        :src="item.coverUrl"
        :alt="item.title"
        class="mt-5 aspect-[21/9] w-full rounded-2xl object-cover"
      />

      <div class="mt-5">
        <MarkdownBody :source="item.body" />
      </div>

      
      <div class="mt-7 flex items-center gap-1 border-y border-stone-200 py-2">
        <button
          type="button"
          class="bu-action flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium"
          :class="actions?.myReaction.value === 'LIKE' ? 'text-brand-600' : 'text-stone-500 hover:bg-stone-100'"
          aria-label="Нравится"
          @click="actions?.toggleReaction('LIKE')"
        >
          <UIcon name="i-lucide-thumbs-up" class="h-[18px] w-[18px]" />
          <span v-if="actions.likeCount.value > 0" class="tabular-nums">{{ actions.likeCount.value }}</span>
        </button>
        <button
          type="button"
          class="bu-action flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium"
          :class="actions?.myReaction.value === 'DISLIKE' ? 'text-red-600' : 'text-stone-500 hover:bg-stone-100'"
          aria-label="Не нравится"
          @click="actions?.toggleReaction('DISLIKE')"
        >
          <UIcon name="i-lucide-thumbs-down" class="h-[18px] w-[18px]" />
          <span v-if="actions.dislikeCount.value > 0" class="tabular-nums">{{ actions.dislikeCount.value }}</span>
        </button>
        <button
          type="button"
          class="bu-action flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium"
          :class="actions?.isFavorite.value ? 'text-brand-600' : 'text-stone-500 hover:bg-stone-100'"
          :aria-label="actions?.isFavorite.value ? 'Убрать из избранного' : 'В избранное'"
          @click="actions?.toggleFavorite()"
        >
          <UIcon :name="actions?.isFavorite.value ? 'i-lucide-bookmark-check' : 'i-lucide-bookmark'" class="h-[18px] w-[18px]" />
          <span class="hidden sm:inline">{{ actions?.isFavorite.value ? 'Сохранено' : 'Сохранить' }}</span>
        </button>
        <span class="flex-1" />
        <UButton
          v-if="!isAuthor"
          variant="ghost"
          color="neutral"
          icon="i-lucide-flag"
          aria-label="Пожаловаться"
          @click="reportOpen = true"
        />
      </div>

      
      <div v-if="isAuthor || auth.canModerate" class="mt-5 rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <p class="text-[13px] font-semibold text-stone-500">
          {{ isAuthor ? 'Ваша запись' : 'Управление (модерация)' }}
        </p>
        <div class="mt-3 flex items-center gap-3">
          <span class="text-sm text-stone-500">Обложка</span>
          <span class="flex-1" />
          <input ref="coverInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onCoverFile" />
          <UButton variant="soft" color="neutral" size="sm" :loading="coverBusy" @click="coverInput?.click()">
            {{ item.coverUrl ? 'Заменить' : 'Загрузить' }}
          </UButton>
          <UButton
            v-if="item.coverUrl"
            variant="ghost"
            color="neutral"
            size="sm"
            :loading="coverBusy"
            @click="removeCover"
          >
            Удалить
          </UButton>
        </div>
        <p v-if="coverError" class="mt-2 text-sm text-red-600" role="alert">{{ coverError }}</p>
        <div class="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
          <UButton
            v-for="s in transitions"
            :key="s"
            variant="soft"
            color="neutral"
            size="sm"
            :loading="statusBusy"
            @click="changeStatus(s)"
          >
            {{ transitionLabel(s) }}
          </UButton>
          <UButton v-if="isAuthor || auth.canModerate" :to="`/content/${item.id}/edit`" variant="soft" color="neutral" size="sm" icon="i-lucide-pen-line">
            Редактировать
          </UButton>
          <span class="flex-1" />
          <UButton
            v-if="showDelete"
            variant="soft"
            color="error"
            size="sm"
            icon="i-lucide-trash-2"
            @click="deleteOpen = true"
          >
            Удалить
          </UButton>
        </div>
      </div>

    </article>

    
    <UModal v-model:open="reportOpen" title="Пожаловаться на запись">
      <template #body>
        <form class="space-y-4" @submit.prevent="submitReport">
          <UFormField label="Причина" name="reason">
            <USelect v-model="reportForm.reason" :items="reasonOptions" value-key="value" class="w-full" />
          </UFormField>
          <UFormField label="Детали (необязательно)" name="details" hint="Что именно нарушено?">
            <UTextarea v-model="reportForm.details" :rows="3" maxlength="2000" class="w-full" />
          </UFormField>
          <p v-if="reportError" class="text-sm text-red-600" role="alert">{{ reportError }}</p>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="neutral" @click="reportOpen = false">Отмена</UButton>
            <UButton type="submit" color="primary" :loading="reportBusy">Отправить жалобу</UButton>
          </div>
        </form>
      </template>
    </UModal>

    
    <UModal v-model:open="deleteOpen" title="Удалить запись?">
      <template #body>
        <p class="text-sm text-stone-500">Действие необратимо. {{ item?.status === 'DRAFT' ? '' : 'Удаление доступно администратору.' }}</p>
        <div class="mt-5 flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="deleteOpen = false">Отмена</UButton>
          <UButton color="error" :loading="deleteBusy" @click="removeItem">Удалить</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import type { ContentItem, ContentStatus, ReportReason } from '~/types/api';
import { apiErrorMessage, formatDate, kindLabel, reasonLabel } from '~/types/api';
import { allowedTransitions, canDelete, statusLabel } from '~/utils/content-rules';

definePageMeta({ layout: 'default' });

const route = useRoute();
const auth = useAuthStore();
const { call, raw } = useApi();
const toast = useToast();
const id = route.params.id as string;

const item = ref<ContentItem | null>(null);
const actions = useContentActions(item);

const { pending, error: loadError, refresh } = await useAsyncData(`content-${id}`, async () => {
  await auth.init();
  if (!auth.isAuthenticated) {
    await navigateTo('/login');
    return null;
  }
  if (!auth.user) await auth.fetchMe().catch(() => {});
  const res = await call<ContentItem>(`/content/${id}`);
  item.value = res;
  return res;
}, { server: false });

const isAuthor = computed(() => !!item.value && !!auth.user && item.value.authorId === auth.user.id);
const transitions = computed(() =>
  item.value ? allowedTransitions(item.value.status, { isAuthor: isAuthor.value, canModerate: auth.canModerate }) : [],
);
const showDelete = computed(() =>
  item.value ? canDelete(item.value.status, { isAuthor: isAuthor.value, isAdmin: auth.isAdmin }) : false,
);

function transitionLabel(s: ContentStatus) {
  return s === 'PUBLISHED' ? 'Опубликовать' : s === 'ARCHIVED' ? 'В архив' : 'В черновики';
}

const statusBusy = ref(false);
async function changeStatus(status: ContentStatus) {
  if (!item.value || statusBusy.value) return;
  statusBusy.value = true;
  try {
    item.value = await call<ContentItem>(`/content/${id}`, { method: 'PATCH', body: { status } });
    toast.add({ title: 'Статус обновлён', color: 'success' });
  } catch (err) {
    toast.add({ title: apiErrorMessage(err), color: 'error' });
  } finally {
    statusBusy.value = false;
  }
}

const deleteOpen = ref(false);
const deleteBusy = ref(false);
async function removeItem() {
  deleteBusy.value = true;
  try {
    await call(`/content/${id}`, { method: 'DELETE' });
    toast.add({ title: 'Запись удалена', color: 'success' });
    await navigateTo('/feed');
  } catch (err) {
    toast.add({ title: apiErrorMessage(err), color: 'error' });
  } finally {
    deleteBusy.value = false;
  }
}

const reportOpen = ref(false);
const reportBusy = ref(false);
const reportError = ref('');


const coverInput = ref<HTMLInputElement | null>(null);
const coverBusy = ref(false);
const coverError = ref('');

async function onCoverFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (coverInput.value) coverInput.value.value = '';
  if (!file || !item.value) return;
  coverError.value = '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    coverError.value = 'Подходят только JPEG, PNG или WebP.';
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    coverError.value = 'Файл должен быть не больше 2 МБ.';
    return;
  }
  coverBusy.value = true;
  try {
    const fd = new FormData();
    fd.append('file', file);
    item.value = await raw<ContentItem>(`/content/${id}/cover`, { method: 'PUT', body: fd });
    toast.add({ title: 'Обложка обновлена', color: 'success' });
  } catch (err) {
    coverError.value = apiErrorMessage(err, 'Не удалось загрузить обложку');
  } finally {
    coverBusy.value = false;
  }
}

async function removeCover() {
  if (!item.value) return;
  coverBusy.value = true;
  coverError.value = '';
  try {
    item.value = await raw<ContentItem>(`/content/${id}/cover`, { method: 'DELETE' });
    toast.add({ title: 'Обложка удалена', color: 'success' });
  } catch (err) {
    coverError.value = apiErrorMessage(err, 'Не удалось удалить обложку');
  } finally {
    coverBusy.value = false;
  }
}
const reportForm = reactive<{ reason: ReportReason; details: string }>({ reason: 'SPAM', details: '' });
const reasonOptions: { label: string; value: ReportReason }[] = (
  ['SPAM', 'HARASSMENT', 'MISINFORMATION', 'COPYRIGHT', 'OTHER'] as ReportReason[]
).map((r) => ({ label: reasonLabel(r), value: r }));

async function submitReport() {
  reportBusy.value = true;
  reportError.value = '';
  try {
    await call('/reports', {
      method: 'POST',
      body: {
        contentId: id,
        reason: reportForm.reason,
        ...(reportForm.details.trim() ? { details: reportForm.details.trim() } : {}),
      },
    });
    reportOpen.value = false;
    toast.add({ title: 'Жалоба отправлена', description: 'Модераторы из сообщества разберут её в ближайшее время.', color: 'success' });
  } catch (err) {
    reportError.value = apiErrorMessage(err, 'Не удалось отправить жалобу');
  } finally {
    reportBusy.value = false;
  }
}
</script>
