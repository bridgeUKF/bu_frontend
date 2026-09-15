<template>
  <div class="min-h-screen bg-white text-stone-900">
    <HealthBanner />

    
    <header class="absolute inset-x-0 top-0 z-20">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <AppLogo />
        <div class="flex items-center gap-2">
          <template v-if="auth.isAuthenticated">
            <UButton to="/feed" color="primary">Открыть главную</UButton>
          </template>
          <template v-else>
            <UButton to="/login" variant="ghost" color="neutral">Войти</UButton>
            <UButton to="/register" color="primary">Создать аккаунт</UButton>
          </template>
        </div>
      </div>
    </header>

    <main>
      <slot />
    </main>

    <footer class="border-t border-stone-200">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-8 sm:px-6">
        <AppLogo />
        <span class="flex-1" />
        <NuxtLink to="/login" class="text-sm text-stone-500 hover:text-stone-800">Вход</NuxtLink>
        <NuxtLink to="/register" class="text-sm text-stone-500 hover:text-stone-800">Регистрация</NuxtLink>
        <NuxtLink to="/feed" class="text-sm text-stone-500 hover:text-stone-800">Главная</NuxtLink>
      </div>
      <p class="mx-auto max-w-6xl px-4 pb-8 text-xs text-stone-400 sm:px-6">
        BridgeU — мост между студентами из СНГ и жизнью в Словакии.
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore();
</script>
