<template>
  <div>
    <UButton to="/feed" variant="ghost" color="neutral" icon="i-lucide-arrow-left" size="sm" class="-ml-2">
      Главная
    </UButton>

    <ErrorState v-if="error" @retry="refresh()" />

    <div v-else-if="pending" class="mt-4" aria-label="Загрузка профиля">
      <div class="flex items-start gap-4">
        <USkeleton class="h-20 w-20 rounded-full" />
        <div class="flex-1">
          <USkeleton class="h-6 w-48" />
          <USkeleton class="mt-2 h-4 w-32" />
        </div>
      </div>
    </div>

    <EmptyState
      v-else-if="!profile"
      icon="i-lucide-user-round"
      title="Профиль не найден"
      description="Возможно, пользователь ещё не заполнил профиль."
    />

    <div v-else class="mt-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200/70 sm:p-6">
      <ProfileHeader :profile="profile" name="Студент" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StudentProfile } from '~/types/api';

definePageMeta({ layout: 'default' });

const route = useRoute();
const auth = useAuthStore();
const { call } = useApi();
const userId = route.params.userId as string;

const profile = ref<StudentProfile | null>(null);

const { pending, error, refresh } = await useAsyncData(`profile-${userId}`, async () => {
  await auth.init();
  if (!auth.isAuthenticated) {
    await navigateTo('/login');
    return null;
  }
  
  if (auth.user && auth.user.id === userId) {
    await navigateTo('/profile');
    return null;
  }
  try {
    profile.value = await call<StudentProfile>(`/profile/${userId}`);
  } catch (err) {
    if ((err as { statusCode?: number })?.statusCode === 404) {
      profile.value = null;
      return null;
    }
    throw err;
  }
  return profile.value;
}, { server: false });
</script>
