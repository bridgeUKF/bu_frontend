<template>
  <div class="min-h-screen bg-stone-50 text-stone-900">
    <div class="mx-auto grid min-h-screen max-w-5xl lg:grid-cols-[1.1fr_1fr]">
      
      <div class="hidden flex-col justify-between px-12 py-10 lg:flex">
        <AppLogo />
        <div>
          <h1 class="max-w-md text-[40px] font-bold leading-[1.1] tracking-tight">
            Знания студентов — в одном месте.
          </h1>
          <p class="mt-4 max-w-sm text-[15px] leading-relaxed text-stone-500">
            Статьи, гайды и заметки. Профили одногруппников. Живое сообщество.
          </p>
          <ul class="mt-8 space-y-3 text-sm text-stone-600">
            <li v-for="point in points" :key="point" class="flex items-center gap-2.5">
              <UIcon name="i-lucide-check" class="h-4 w-4 text-brand-600" />
              {{ point }}
            </li>
          </ul>
        </div>
        <p class="text-xs text-stone-400">BridgeU — студенческая платформа</p>
      </div>

      
      <div class="flex flex-col justify-center px-4 py-10 sm:px-8">
        <div class="mb-8 lg:hidden">
          <AppLogo />
        </div>
        <div class="mx-auto w-full max-w-sm">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const points = [
  'База знаний: статьи, гайды, заметки',
  'Избранное, реакции и поиск',
  'Уведомления и модерация сообщества',
];
</script>
