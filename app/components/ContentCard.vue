<template>
  <article class="px-1 py-5 first:pt-1 last:pb-1 sm:px-2">
    <div class="flex items-center gap-2 text-[12px] font-medium text-stone-400">
      <span class="uppercase tracking-wide">{{ kindLabel(item.kind) }}</span>
      <span aria-hidden="true">·</span>
      <time :datetime="item.createdAt">{{ formatDate(item.createdAt) }}</time>
      <span
        v-if="showStatus"
        class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
        :class="item.status === 'PUBLISHED'
          ? 'bg-brand-50 text-brand-700'
          : item.status === 'DRAFT'
            ? 'bg-stone-100 text-stone-500'
            : 'bg-amber-50 text-amber-700'"
      >
        {{ statusLabel(item.status) }}
      </span>
    </div>

    <NuxtLink
      :to="`/content/${item.id}`"
      class="mt-1.5 block text-[17px] font-semibold leading-snug tracking-tight text-stone-900 hover:underline hover:decoration-stone-300 hover:underline-offset-4"
    >
      {{ item.title }}
    </NuxtLink>
    <NuxtLink v-if="item.coverUrl" :to="`/content/${item.id}`" class="mt-2.5 block" :aria-label="item.title">
      <img
        :src="item.coverUrl"
        :alt="item.title"
        loading="lazy"
        class="aspect-[16/9] w-full rounded-xl object-cover"
      />
    </NuxtLink>
    <p class="mt-1 line-clamp-3 text-sm leading-relaxed text-stone-600">{{ excerpt }}</p>

    <div class="mt-3 flex items-center gap-1">
      <button
        type="button"
        class="bu-action flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium"
        :class="myReaction === 'LIKE' ? 'text-brand-600' : 'text-stone-400 hover:bg-stone-100 hover:text-stone-600'"
        :aria-pressed="myReaction === 'LIKE'"
        aria-label="Нравится"
        @click="toggleReaction('LIKE')"
      >
        <UIcon name="i-lucide-thumbs-up" class="h-4 w-4" />
        <span v-if="likeCount > 0" class="tabular-nums">{{ likeCount }}</span>
      </button>
      <button
        type="button"
        class="bu-action flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium"
        :class="myReaction === 'DISLIKE' ? 'text-red-600' : 'text-stone-400 hover:bg-stone-100 hover:text-stone-600'"
        :aria-pressed="myReaction === 'DISLIKE'"
        aria-label="Не нравится"
        @click="toggleReaction('DISLIKE')"
      >
        <UIcon name="i-lucide-thumbs-down" class="h-4 w-4" />
        <span v-if="dislikeCount > 0" class="tabular-nums">{{ dislikeCount }}</span>
      </button>
      <span class="flex-1" />
      <button
        type="button"
        class="bu-action flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium"
        :class="isFavorite ? 'text-brand-600' : 'text-stone-400 hover:bg-stone-100 hover:text-stone-600'"
        :aria-pressed="isFavorite"
        :aria-label="isFavorite ? 'Убрать из избранного' : 'В избранное'"
        @click="toggleFavorite()"
      >
        <UIcon :name="isFavorite ? 'i-lucide-bookmark-check' : 'i-lucide-bookmark'" class="h-4 w-4" />
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { ContentItem } from '~/types/api';
import { formatDate, kindLabel } from '~/types/api';
import { stripMarkdown } from '~/utils/markdown';
import { statusLabel } from '~/utils/content-rules';

const props = withDefaults(defineProps<{ item: ContentItem; showStatus?: boolean }>(), {
  showStatus: false,
});

const excerpt = computed(() => stripMarkdown(props.item.body));

const { likeCount, dislikeCount, myReaction, isFavorite, toggleReaction, toggleFavorite } =
  useContentActions(toRef(props, 'item') as Ref<ContentItem | null>);
</script>
