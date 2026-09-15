<template>
  <div>
    <div
      class="flex h-11 w-11 items-center justify-center rounded-full"
      :class="state === 'ok' ? 'bg-brand-50 text-brand-600' : state === 'error' ? 'bg-stone-100 text-stone-400' : 'bg-stone-100 text-stone-400'"
    >
      <UIcon :name="icon" class="h-5 w-5" />
    </div>
    <h1 class="mt-4 text-[26px] font-bold tracking-tight">{{ title }}</h1>
    <p class="mt-1.5 text-sm leading-relaxed text-stone-500">{{ description }}</p>

    <UButton v-if="state === 'ok'" to="/login" color="primary" size="lg" block class="mt-7">
      Войти в аккаунт
    </UButton>

    <template v-if="state === 'error'">
      <form class="mt-7 space-y-3" novalidate @submit.prevent="resend">
        <UFormField label="Email" name="email" :error="resendTouched && !resendEmail.trim() ? 'Заполните поле' : undefined">
          <UInput
            v-model="resendEmail"
            type="email"
            autocomplete="email"
            placeholder="you@univ.ru"
            size="lg"
            class="w-full"
            @blur="resendTouched = true"
          />
        </UFormField>
        <UButton type="submit" variant="soft" color="neutral" size="lg" block :loading="resending">
          Отправить письмо заново
        </UButton>
      </form>
      <p class="mt-6 text-center text-sm text-stone-500">
        <NuxtLink to="/register" class="font-semibold text-stone-900 underline-offset-4 hover:underline">
          Назад к регистрации
        </NuxtLink>
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' });

const route = useRoute();
const toast = useToast();
const { raw, apiBase } = useApi();

type State = 'pending' | 'ok' | 'error';
const state = ref<State>('pending');
const resendEmail = ref('');
const resendTouched = ref(false);
const resending = ref(false);

const icon = computed(() =>
  state.value === 'ok' ? 'i-lucide-check' : state.value === 'error' ? 'i-lucide-mail-x' : 'i-lucide-loader-circle',
);
const title = computed(() =>
  state.value === 'ok' ? 'Почта подтверждена' : state.value === 'error' ? 'Ссылка не подошла' : 'Подтверждаем…',
);
const description = computed(() =>
  state.value === 'ok'
    ? 'Теперь можно войти в аккаунт.'
    : state.value === 'error'
      ? 'Ссылка недействительна или истекла. Введите email — пришлём новую.'
      : 'Проверяем токен, это займёт пару секунд.',
);

onMounted(async () => {
  const token = route.query.token;
  if (typeof token !== 'string' || !token) {
    state.value = 'error';
    return;
  }
  try {
    await raw('/auth/verify-email', { method: 'POST', body: { token } });
    state.value = 'ok';
  } catch {
    state.value = 'error';
  }
});

async function resend() {
  resendTouched.value = true;
  const email = resendEmail.value.trim().toLowerCase();
  if (!email) return;
  resending.value = true;
  try {
    
    await $fetch(`${apiBase}/auth/resend-verification`, { method: 'POST', body: { email } });
    toast.add({ title: 'Письмо отправлено', description: 'Проверьте почту.', color: 'success' });
  } catch {
    toast.add({ title: 'Не удалось отправить письмо', color: 'error' });
  } finally {
    resending.value = false;
  }
}
</script>
