<template>
  <div>
    <h1 class="text-[26px] font-bold tracking-tight">С возвращением</h1>
    <p class="mt-1.5 text-sm text-stone-500">Войдите, чтобы продолжить.</p>

    <form class="mt-7 space-y-4" novalidate @submit.prevent="onSubmit">
      <UFormField label="Email" name="email" :error="fieldError('email') || undefined">
        <UInput
          v-model="form.email"
          type="email"
          autocomplete="email"
          placeholder="you@univ.ru"
          size="lg"
          class="w-full"
          @blur="touched.email = true"
        />
      </UFormField>
      <UFormField label="Пароль" name="password" :error="fieldError('password') || undefined">
        <UInput
          v-model="form.password"
          type="password"
          autocomplete="current-password"
          placeholder="Ваш пароль"
          size="lg"
          class="w-full"
          @blur="touched.password = true"
        />
      </UFormField>
      <p v-if="submitError" class="text-sm text-red-600" role="alert">{{ submitError }}</p>
      <UButton type="submit" color="primary" size="lg" block :loading="loading">Войти</UButton>
    </form>

    <p class="mt-6 text-center text-sm text-stone-500">
      Нет аккаунта?
      <NuxtLink to="/register" class="font-semibold text-stone-900 underline-offset-4 hover:underline">
        Зарегистрироваться
      </NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { apiErrorMessage } from '~/types/api';

definePageMeta({ layout: 'auth' });

const auth = useAuthStore();
const toast = useToast();
const form = reactive({ email: '', password: '' });
const loading = ref(false);
const submitError = ref('');
const touched = reactive({ email: false, password: false });

function fieldError(name: 'email' | 'password'): string {
  if (!touched[name]) return '';
  if (!form[name].trim()) return 'Заполните поле';
  if (name === 'email' && !/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Похоже, это не email';
  return '';
}

async function onSubmit() {
  touched.email = touched.password = true;
  if (fieldError('email') || fieldError('password')) return;
  loading.value = true;
  submitError.value = '';
  try {
    await auth.login(form.email.trim().toLowerCase(), form.password);
    toast.add({ title: 'С возвращением!', color: 'success' });
    await navigateTo('/feed');
  } catch (err) {
    submitError.value = apiErrorMessage(err, 'Не удалось войти');
  } finally {
    loading.value = false;
  }
}
</script>
