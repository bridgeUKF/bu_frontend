<template>
  <div class="px-4 py-14 text-center">
    <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-500">
      <UIcon name="i-lucide-cloud-off" class="h-5 w-5" />
    </div>
    <p class="mt-4 text-[15px] font-semibold text-stone-900">{{ title }}</p>
    <p class="mx-auto mt-1 max-w-xs text-sm text-stone-500">{{ description }}</p>
    <div class="mt-5">
      <UButton color="neutral" variant="soft" @click="$emit('retry')">Попробовать снова</UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ title?: string; description?: string }>(), {
  title: 'Не удалось загрузить',
  description: 'Проверьте соединение и попробуйте ещё раз.',
});
defineEmits<{ retry: [] }>();
</script>
