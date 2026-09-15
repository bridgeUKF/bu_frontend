<template>
  <div>
    <div class="flex gap-1 border-b border-stone-200" role="tablist" aria-label="Разделы профиля">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.value"
        class="relative px-3 py-2 text-sm transition-colors"
        :class="activeTab === tab.value ? 'font-semibold text-stone-900' : 'font-medium text-stone-400 hover:text-stone-600'"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
        <span v-if="activeTab === tab.value" class="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500" />
      </button>
    </div>

    
    <div v-if="activeTab === 'profile'" class="mt-6">
      <ErrorState v-if="profileError" @retry="loadProfile()" />
      <div v-else-if="profilePending" aria-label="Загрузка профиля">
        <div class="flex items-start gap-4">
          <USkeleton class="h-20 w-20 rounded-full" />
          <div class="flex-1">
            <USkeleton class="h-6 w-48" />
            <USkeleton class="mt-2 h-4 w-32" />
          </div>
        </div>
        <USkeleton class="mt-4 h-4 w-full" />
        <USkeleton class="mt-2 h-4 w-2/3" />
      </div>

      <EmptyState
        v-else-if="!profile && !editing"
        icon="i-lucide-user-round"
        title="Расскажите о себе"
        description="Где учитесь, чем интересуетесь — так вас найдут будущие друзья."
      >
        <template #action>
          <UButton color="primary" icon="i-lucide-pen-line" @click="startCreate">Заполнить профиль</UButton>
        </template>
      </EmptyState>

      
      <div v-else-if="profile && !editing" class="rounded-2xl bg-white p-5 ring-1 ring-stone-200/70 sm:p-6">
        <ProfileHeader :profile="profile" :name="displayName">
          <template #actions>
            <UButton variant="soft" color="neutral" size="sm" icon="i-lucide-pen-line" @click="startEdit">
              Редактировать
            </UButton>
          </template>
        </ProfileHeader>
        <div class="mt-5 flex items-center gap-3 border-t border-stone-100 pt-4">
          <span class="text-sm font-medium text-stone-500">Фото</span>
          <span class="flex-1" />
          <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onFile" />
          <UButton variant="soft" color="neutral" size="sm" :loading="avatarBusy" @click="fileInput?.click()">
            {{ profile.avatarUrl ? 'Заменить' : 'Загрузить' }}
          </UButton>
          <UButton
            v-if="profile.avatarUrl"
            variant="ghost"
            color="neutral"
            size="sm"
            :loading="avatarBusy"
            @click="removeAvatar"
          >
            Удалить
          </UButton>
        </div>
        <p v-if="avatarError" class="mt-2 text-sm text-red-600" role="alert">{{ avatarError }}</p>
      </div>

      
      <form v-else-if="editing && form" class="rounded-2xl bg-white p-5 ring-1 ring-stone-200/70 sm:p-6" novalidate @submit.prevent="saveProfile">
        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="Университет" name="university" :error="formError('university', 200)">
            <UInput v-model="form.university" class="w-full" maxlength="200" />
          </UFormField>
          <UFormField label="Факультет" name="faculty" :error="formError('faculty', 200)">
            <UInput v-model="form.faculty" class="w-full" maxlength="200" />
          </UFormField>
          <UFormField label="Курс" name="studyYear">
            <USelect v-model="form.studyYear" :items="yearOptions" value-key="value" class="w-full" />
          </UFormField>
          <UFormField label="Город" name="city" :error="formError('city', 150)">
            <UInput v-model="form.city" class="w-full" maxlength="150" />
          </UFormField>
        </div>
        <UFormField label="О себе" name="bio" class="mt-4" :error="formError('bio', 2000)">
          <UTextarea v-model="form.bio" :rows="4" maxlength="2000" class="w-full" />
        </UFormField>
        <UFormField label="Интересы" name="interests" hint="Через запятую, максимум 20" class="mt-4" :error="interestsError">
          <UInput v-model="form.interests" class="w-full" placeholder="дизайн, backend, волейбол" />
        </UFormField>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <UFormField label="Telegram" name="telegram" :error="formError('telegram', 100)">
            <UInput v-model="form.telegram" class="w-full" maxlength="100" placeholder="@nick" />
          </UFormField>
          <UFormField label="Сайт" name="website" :error="formError('website', 500)">
            <UInput v-model="form.website" class="w-full" maxlength="500" />
          </UFormField>
          <UFormField label="GitHub" name="github" :error="formError('github', 200)">
            <UInput v-model="form.github" class="w-full" maxlength="200" />
          </UFormField>
          <UFormField label="LinkedIn" name="linkedin" :error="formError('linkedin', 200)">
            <UInput v-model="form.linkedin" class="w-full" maxlength="200" />
          </UFormField>
        </div>
        <p v-if="saveError" class="mt-3 text-sm text-red-600" role="alert">{{ saveError }}</p>
        <div class="mt-5 flex gap-2">
          <UButton type="submit" color="primary" :loading="saveBusy">Сохранить</UButton>
          <UButton v-if="profile" variant="ghost" color="neutral" @click="cancelEdit">Отмена</UButton>
        </div>
      </form>
    </div>

    
    <div v-else-if="activeTab === 'posts'" class="mt-6">
      <div class="flex flex-wrap items-center gap-2">
        <div class="flex gap-1">
          <button
            v-for="opt in statusOptions"
            :key="opt.value ?? 'ALL'"
            type="button"
            class="rounded-full px-3 py-1.5 text-[13px] transition-colors"
            :class="postStatus === opt.value ? 'bg-stone-900 font-semibold text-white' : 'bg-white font-medium text-stone-500 ring-1 ring-stone-200 hover:text-stone-800'"
            @click="postStatus = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
        <span class="flex-1" />
        <UButton to="/content/new" icon="i-lucide-pen-line" size="sm" color="primary">Поделиться</UButton>
      </div>

      <ErrorState v-if="postsError" @retry="loadPosts(true)" />
      <div v-else-if="postsPending && posts.length === 0" aria-label="Загрузка публикаций">
        <div v-for="i in 3" :key="i" class="border-b border-stone-100 px-1 py-5 last:border-0">
          <USkeleton class="h-3 w-28" />
          <USkeleton class="mt-2.5 h-5 w-2/3" />
        </div>
      </div>
      <EmptyState
        v-else-if="posts.length === 0"
        icon="i-lucide-file-text"
        title="Вы пока ничем не делились"
        :description="postStatus ? 'В этом статусе пусто.' : 'Ваши статьи, гайды и заметки появятся здесь.'"
      >
        <template #action>
          <UButton to="/content/new" color="primary">Поделиться</UButton>
        </template>
      </EmptyState>
      <div v-else class="mt-4 divide-y divide-stone-100 rounded-2xl bg-white px-4 ring-1 ring-stone-200/70 sm:px-5">
        <ContentCard v-for="item in posts" :key="item.id" :item="item" show-status />
      </div>
      <div v-if="posts.length > 0 && posts.length < postsTotal" class="mt-5 text-center">
        <UButton variant="soft" color="neutral" :loading="postsMore" @click="loadPosts(false)">Показать ещё</UButton>
      </div>
    </div>

    
    <div v-else-if="activeTab === 'account'" class="mt-6 space-y-4">
      <section class="rounded-2xl bg-white p-5 ring-1 ring-stone-200/70 sm:p-6">
        <h2 class="text-[15px] font-semibold">Имя</h2>
        <form class="mt-3 grid gap-3 sm:grid-cols-2" novalidate @submit.prevent="saveName">
          <UFormField label="Имя" name="firstName">
            <UInput v-model="nameForm.firstName" class="w-full" maxlength="100" />
          </UFormField>
          <UFormField label="Фамилия" name="lastName">
            <UInput v-model="nameForm.lastName" class="w-full" maxlength="100" />
          </UFormField>
          <div class="sm:col-span-2">
            <p v-if="nameError" class="mb-2 text-sm text-red-600" role="alert">{{ nameError }}</p>
            <UButton type="submit" color="primary" :loading="nameBusy">Сохранить имя</UButton>
          </div>
        </form>
        <p class="mt-4 border-t border-stone-100 pt-4 text-sm text-stone-500">{{ auth.user?.email }}</p>
      </section>

      <section class="rounded-2xl bg-white p-5 ring-1 ring-stone-200/70 sm:p-6">
        <h2 class="text-[15px] font-semibold">Сессии</h2>
        <p class="mt-1 text-sm text-stone-500">Выйдите здесь или завершите всё сразу — например, если забыли выйти в компьютерном классе.</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <UButton variant="soft" color="neutral" icon="i-lucide-log-out" :loading="logoutBusy" @click="doLogout">
            Выйти
          </UButton>
          <UButton variant="soft" color="neutral" icon="i-lucide-log-out" :loading="logoutAllBusy" @click="doLogoutAll">
            Выйти везде
          </UButton>
        </div>
      </section>
    </div>

    
    <div v-else-if="activeTab === 'security'" class="mt-6">
      <section class="rounded-2xl bg-white p-5 ring-1 ring-stone-200/70 sm:p-6">
        <h2 class="text-[15px] font-semibold">Смена пароля</h2>
        <p class="mt-1 text-sm text-stone-500">После смены придётся войти заново на всех устройствах.</p>
        <form class="mt-4 max-w-sm space-y-4" novalidate @submit.prevent="changePassword">
          <UFormField label="Текущий пароль" name="currentPassword">
            <UInput v-model="pwForm.current" type="password" autocomplete="current-password" class="w-full" />
          </UFormField>
          <UFormField label="Новый пароль" name="newPassword" hint="Минимум 8 символов" :error="pwError">
            <UInput v-model="pwForm.next" type="password" autocomplete="new-password" class="w-full" />
          </UFormField>
          <p v-if="pwSubmitError" class="text-sm text-red-600" role="alert">{{ pwSubmitError }}</p>
          <UButton type="submit" color="primary" :loading="pwBusy">Сменить пароль</UButton>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ContentItem, ContentStatus, Paged, StudentProfile } from '~/types/api';
import { apiErrorMessage } from '~/types/api';

definePageMeta({ layout: 'default' });

type Tab = 'profile' | 'posts' | 'account' | 'security';
const tabs: { label: string; value: Tab }[] = [
  { label: 'Профиль', value: 'profile' },
  { label: 'Мои публикации', value: 'posts' },
  { label: 'Аккаунт', value: 'account' },
  { label: 'Безопасность', value: 'security' },
];
const activeTab = ref<Tab>('profile');

const auth = useAuthStore();
const { call, raw } = useApi();
const toast = useToast();
const profileCache = useProfileCache();

if (import.meta.client) {
  await auth.init();
  if (!auth.isAuthenticated) await navigateTo('/login');
}

const displayName = computed(() =>
  auth.user ? `${auth.user.firstName} ${auth.user.lastName}` : '',
);


const profile = ref<StudentProfile | null>(null);
const profilePending = ref(true);
const profileError = ref(false);

async function loadProfile() {
  profilePending.value = true;
  profileError.value = false;
  try {
    if (!auth.user) await auth.fetchMe();
    profile.value = await profileCache.fetchMine(true);
  } catch (err) {
    if ((err as { statusCode?: number })?.statusCode !== 404) profileError.value = true;
    else profile.value = null;
  } finally {
    profilePending.value = false;
  }
}
await loadProfile();


const editing = ref(false);
const form = ref<{
  university: string; faculty: string; studyYear: number | null; bio: string;
  city: string; telegram: string; github: string; linkedin: string; website: string; interests: string;
} | null>(null);
const saveBusy = ref(false);
const saveError = ref('');

const yearOptions = [
  { label: 'Не указан', value: null },
  ...[1, 2, 3, 4, 5, 6].map((y) => ({ label: `${y} курс`, value: y })),
];

function startEdit() {
  const p = profile.value;
  form.value = {
    university: p?.university ?? '', faculty: p?.faculty ?? '', studyYear: p?.studyYear ?? null,
    bio: p?.bio ?? '', city: p?.city ?? '', telegram: p?.telegram ?? '',
    github: p?.github ?? '', linkedin: p?.linkedin ?? '', website: p?.website ?? '',
    interests: (p?.interests ?? []).join(', '),
  };
  saveError.value = '';
  editing.value = true;
}
function startCreate() {
  startEdit();
}
function cancelEdit() {
  editing.value = false;
  form.value = null;
  saveError.value = '';
}

function formError(field: string, max: number): string | undefined {
  const v = (form.value?.[field as keyof typeof form.value] as string | null) ?? '';
  if (typeof v === 'string' && v.trim().length > max) return `Максимум ${max} символов`;
  return undefined;
}
const interestsError = computed<string | undefined>(() => {
  const list = (form.value?.interests ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (list.length > 20) return 'Максимум 20 интересов';
  if (list.some((s) => s.length > 50)) return 'Каждый интерес — максимум 50 символов';
  return undefined;
});

async function saveProfile() {
  if (!form.value || formError('university', 200) || formError('faculty', 200) || formError('bio', 2000)
    || formError('city', 150) || formError('telegram', 100) || formError('github', 200)
    || formError('linkedin', 200) || formError('website', 500) || interestsError.value) return;
  const f = form.value;
  const trim = (s: string) => (s.trim() ? s.trim() : undefined);
  const interests = f.interests.split(',').map((s) => s.trim()).filter(Boolean);
  const body: Record<string, unknown> = {};
  const set = (k: string, v: unknown) => { if (v !== undefined) body[k] = v; };
  set('university', trim(f.university)); set('faculty', trim(f.faculty));
  set('bio', trim(f.bio)); set('city', trim(f.city)); set('telegram', trim(f.telegram));
  set('github', trim(f.github)); set('linkedin', trim(f.linkedin)); set('website', trim(f.website));
  if (f.studyYear !== null) body.studyYear = f.studyYear;
  if (interests.length > 0) body.interests = interests;
  if (Object.keys(body).length === 0) {
    saveError.value = apiErrorMessage({ statusCode: 400, data: { statusCode: 400, message: 'Nothing to update' } });
    return;
  }
  saveBusy.value = true;
  saveError.value = '';
  try {
    const saved = await call<StudentProfile>('/profile/me', { method: 'PUT', body });
    profile.value = saved;
    profileCache.set(saved);
    editing.value = false;
    toast.add({ title: 'Профиль сохранён', color: 'success' });
  } catch (err) {
    saveError.value = apiErrorMessage(err, 'Не удалось сохранить');
  } finally {
    saveBusy.value = false;
  }
}


const fileInput = ref<HTMLInputElement | null>(null);
const avatarBusy = ref(false);
const avatarError = ref('');

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (fileInput.value) fileInput.value.value = '';
  if (!file) return;
  avatarError.value = '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    avatarError.value = 'Подходят только JPEG, PNG или WebP.';
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    avatarError.value = 'Файл должен быть не больше 2 МБ.';
    return;
  }
  avatarBusy.value = true;
  try {
    const fd = new FormData();
    fd.append('file', file);
    const saved = await raw<StudentProfile>('/profile/me/avatar', { method: 'PUT', body: fd });
    profile.value = saved;
    profileCache.set(saved);
    toast.add({ title: 'Фото обновлено', color: 'success' });
  } catch (err) {
    avatarError.value = apiErrorMessage(err, 'Не удалось загрузить фото');
  } finally {
    avatarBusy.value = false;
  }
}

async function removeAvatar() {
  avatarBusy.value = true;
  avatarError.value = '';
  try {
    const saved = await raw<StudentProfile>('/profile/me/avatar', { method: 'DELETE' });
    profile.value = saved;
    profileCache.set(saved);
    toast.add({ title: 'Фото удалено', color: 'success' });
  } catch (err) {
    avatarError.value = apiErrorMessage(err, 'Не удалось удалить фото');
  } finally {
    avatarBusy.value = false;
  }
}


const postStatus = ref<ContentStatus | null>(null);
const statusOptions: { label: string; value: ContentStatus | null }[] = [
  { label: 'Все', value: null },
  { label: 'Черновики', value: 'DRAFT' },
  { label: 'Опубликованные', value: 'PUBLISHED' },
  { label: 'Архив', value: 'ARCHIVED' },
];
const posts = ref<ContentItem[]>([]);
const postsTotal = ref(0);
const postsPending = ref(false);
const postsError = ref(false);
const postsMore = ref(false);

async function loadPosts(reset: boolean) {
  if (reset) {
    posts.value = [];
    postsTotal.value = 0;
  }
  const append = !reset && posts.value.length > 0;
  if (append) postsMore.value = true;
  else { postsPending.value = true; postsError.value = false; }
  try {
    const query: Record<string, string> = { limit: '20', offset: String(reset ? 0 : posts.value.length) };
    if (postStatus.value) query.status = postStatus.value;
    const res = await call<Paged<ContentItem>>(`/content/mine?${new URLSearchParams(query)}`);
    posts.value = reset ? res.items : [...posts.value, ...res.items];
    postsTotal.value = res.total;
  } catch {
    if (reset) postsError.value = true;
  } finally {
    postsPending.value = false;
    postsMore.value = false;
  }
}

watch([activeTab, postStatus], ([tab]) => {
  if (tab === 'posts') loadPosts(true);
});


const nameForm = reactive({ firstName: auth.user?.firstName ?? '', lastName: auth.user?.lastName ?? '' });
watch(() => auth.user, (u) => {
  if (u) {
    nameForm.firstName = u.firstName;
    nameForm.lastName = u.lastName;
  }
});
const nameBusy = ref(false);
const nameError = ref('');

async function saveName() {
  const body: Record<string, string> = {};
  if (nameForm.firstName.trim()) body.firstName = nameForm.firstName.trim();
  if (nameForm.lastName.trim()) body.lastName = nameForm.lastName.trim();
  if (Object.keys(body).length === 0) {
    nameError.value = 'Нечего сохранять — измените хотя бы одно поле.';
    return;
  }
  nameBusy.value = true;
  nameError.value = '';
  try {
    const updated = await call<{ firstName: string; lastName: string }>('/auth/me', { method: 'PATCH', body });
    if (auth.user) auth.setUser({ ...auth.user, ...updated });
    toast.add({ title: 'Имя обновлено', color: 'success' });
  } catch (err) {
    nameError.value = apiErrorMessage(err, 'Не удалось сохранить');
  } finally {
    nameBusy.value = false;
  }
}

const logoutBusy = ref(false);
const logoutAllBusy = ref(false);
async function doLogout() {
  logoutBusy.value = true;
  try {
    await auth.logout();
    profileCache.clear();
    await navigateTo('/');
  } finally {
    logoutBusy.value = false;
  }
}
async function doLogoutAll() {
  logoutAllBusy.value = true;
  try {
    const { revoked } = { revoked: await auth.logoutAll() };
    profileCache.clear();
    toast.add({ title: `Завершено сессий: ${revoked}`, color: 'success' });
    await navigateTo('/login');
  } catch (err) {
    toast.add({ title: apiErrorMessage(err), color: 'error' });
  } finally {
    logoutAllBusy.value = false;
  }
}


const pwForm = reactive({ current: '', next: '' });
const pwBusy = ref(false);
const pwSubmitError = ref('');
const pwError = computed<string | undefined>(() => {
  if (!pwForm.next) return undefined;
  if (pwForm.next.length < 8 || !/\S/.test(pwForm.next)) return 'Минимум 8 символов';
  return undefined;
});

async function changePassword() {
  pwSubmitError.value = '';
  if (!pwForm.current.trim() || !pwForm.next || pwError.value) {
    if (!pwForm.current.trim() || !pwForm.next) pwSubmitError.value = 'Заполните оба поля.';
    return;
  }
  pwBusy.value = true;
  try {
    await call('/auth/change-password', {
      method: 'POST',
      body: { currentPassword: pwForm.current, newPassword: pwForm.next },
    });
    toast.add({ title: 'Пароль сменён', description: 'Войдите заново.', color: 'success' });
    await auth.clear();
    profileCache.clear();
    await navigateTo('/login');
  } catch (err) {
    const status = (err as { statusCode?: number })?.statusCode;
    pwSubmitError.value = status === 401
      ? 'Неверный текущий пароль.'
      : apiErrorMessage(err, 'Не удалось сменить пароль');
  } finally {
    pwBusy.value = false;
  }
}
</script>
