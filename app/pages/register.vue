<template>
  <div>
    <template v-if="!done">
      <h1 class="text-[26px] font-bold tracking-tight">Создать аккаунт</h1>
      <p class="mt-1.5 text-sm text-stone-500">Минута — и вы внутри.</p>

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
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Имя" name="firstName" :error="fieldError('firstName') || undefined">
            <UInput
              v-model="form.firstName"
              autocomplete="given-name"
              placeholder="Иван"
              size="lg"
              class="w-full"
              @blur="touched.firstName = true"
            />
          </UFormField>
          <UFormField label="Фамилия" name="lastName" :error="fieldError('lastName') || undefined">
            <UInput
              v-model="form.lastName"
              autocomplete="family-name"
              placeholder="Петров"
              size="lg"
              class="w-full"
              @blur="touched.lastName = true"
            />
          </UFormField>
        </div>
        <UFormField label="Пароль" name="password" hint="Минимум 8 символов" :error="fieldError('password') || undefined">
          <UInput
            v-model="form.password"
            type="password"
            autocomplete="new-password"
            placeholder="Придумайте пароль"
            size="lg"
            class="w-full"
            @blur="touched.password = true"
          />
        </UFormField>
        <p v-if="submitError" class="text-sm text-red-600" role="alert">{{ submitError }}</p>
        <UButton type="submit" color="primary" size="lg" block :loading="loading">
          Создать аккаунт
        </UButton>
      </form>

      <p class="mt-6 text-center text-sm text-stone-500">
        Уже есть аккаунт?
        <NuxtLink to="/login" class="font-semibold text-stone-900 underline-offset-4 hover:underline">
          Войти
        </NuxtLink>
      </p>
    </template>

    <template v-else>
      <div class="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <UIcon name="i-lucide-mail-check" class="h-5 w-5" />
      </div>
      <h1 class="mt-4 text-[26px] font-bold tracking-tight">Проверьте почту</h1>
      <p class="mt-1.5 text-sm leading-relaxed text-stone-500">
        Отправили письмо со ссылкой для подтверждения на
        <span class="font-semibold text-stone-800">{{ form.email }}</span>.
        Перейдите по ней — и можно входить.
      </p>
      <UButton to="/login" color="primary" size="lg" block class="mt-7">К входу</UButton>
    </template>
  </div>
</template>

<script setup lang="ts">
import { apiErrorMessage } from '~/types/api';

definePageMeta({ layout: 'auth' });

const auth = useAuthStore();
const toast = useToast();
const form = reactive({ email: '', password: '', firstName: '', lastName: '' });
const loading = ref(false);
const submitError = ref('');
const done = ref(false);
const touched = reactive({ email: false, password: false, firstName: false, lastName: false });

function fieldError(name: keyof typeof form): string {
  if (!touched[name]) return '';
  const v = form[name].trim();
  if (!v) return 'Заполните поле';
  if (name === 'email' && !/^\S+@\S+\.\S+$/.test(v)) return 'Похоже, это не email';
  if (name === 'password' && (v.length < 8 || !/\S/.test(v))) return 'Минимум 8 символов';
  if ((name === 'firstName' || name === 'lastName') && v.length > 100) return 'Максимум 100 символов';
  return '';
}

async function onSubmit() {
  (Object.keys(touched) as (keyof typeof touched)[]).forEach((k) => (touched[k] = true));
  if (fieldError('email') || fieldError('password') || fieldError('firstName') || fieldError('lastName')) return;
  loading.value = true;
  submitError.value = '';
  try {
    await auth.register({
      email: form.email.trim().toLowerCase(),
      password: form.password,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
    });
    done.value = true;
    toast.add({ title: 'Аккаунт создан', description: 'Проверьте почту для подтверждения.', color: 'success' });
  } catch (err) {
    submitError.value = apiErrorMessage(err, 'Не удалось зарегистрироваться');
  } finally {
    loading.value = false;
  }
}
</script>
