<template>
  <div class="px-4 py-14 text-center">
    <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-stone-400">
      <UIcon :name="icon" class="h-5 w-5" />
    </div>
    <p class="mt-4 text-[15px] font-semibold text-stone-900">{{ title }}</p>
    <p v-if="description" class="mx-auto mt-1 max-w-xs text-sm text-stone-500">{{ description }}</p>
    <div v-if="$slots.action" class="mt-5">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ icon?: string; title: string; description?: string }>(), {
  icon: 'i-lucide-inbox',
});
</script>
