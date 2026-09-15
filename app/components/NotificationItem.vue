<template>
  <button
    type="button"
    class="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-stone-50"
    :class="!notification.readAt ? 'bg-brand-50/50' : ''"
    @click="$emit('open', notification)"
  >
    <span
      class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
      :class="!notification.readAt ? 'bg-brand-500' : 'bg-transparent'"
      aria-hidden="true"
    />
    <span class="min-w-0 flex-1">
      <span class="block text-sm font-semibold text-stone-900">{{ notificationTitle(notification) }}</span>
      <span v-if="notification.body" class="mt-0.5 line-clamp-2 block text-[13px] leading-relaxed text-stone-500">
        {{ notification.body }}
      </span>
      <span class="mt-1 block text-xs text-stone-400">{{ formatDate(notification.createdAt) }}</span>
    </span>
    <UIcon name="i-lucide-chevron-right" class="mt-1 h-4 w-4 shrink-0 text-stone-300" />
  </button>
</template>

<script setup lang="ts">
import type { NotificationItem } from '~/types/api';
import { formatDate, notificationTitle } from '~/types/api';

defineProps<{ notification: NotificationItem }>();
defineEmits<{ open: [n: NotificationItem] }>();
</script>
