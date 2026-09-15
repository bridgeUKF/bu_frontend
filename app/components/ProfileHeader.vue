<template>
  <div>
    <div class="flex items-start gap-4">
      <UAvatar :src="profile.avatarUrl || undefined" :alt="displayName" size="3xl" />
      <div class="min-w-0 flex-1 pt-0.5">
        <h1 class="truncate text-[22px] font-bold tracking-tight">{{ displayName }}</h1>
        <p v-if="subtitle" class="mt-0.5 truncate text-sm text-stone-500">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </div>

    <p v-if="profile.bio" class="mt-4 text-[15px] leading-relaxed text-stone-700">{{ profile.bio }}</p>

    <dl v-if="meta.length > 0" class="mt-4 space-y-2 text-sm">
      <div v-for="row in meta" :key="row.label" class="flex items-center gap-2.5 text-stone-600">
        <UIcon :name="row.icon" class="h-4 w-4 shrink-0 text-stone-400" />
        <dt class="sr-only">{{ row.label }}</dt>
        <dd class="truncate">{{ row.value }}</dd>
      </div>
    </dl>

    <div v-if="profile.interests.length > 0" class="mt-4 flex flex-wrap gap-1.5">
      <span
        v-for="tag in profile.interests"
        :key="tag"
        class="rounded-full bg-stone-100 px-2.5 py-1 text-[12px] font-medium text-stone-600"
      >
        {{ tag }}
      </span>
    </div>

    <div v-if="links.length > 0" class="mt-4 space-y-2 border-t border-stone-100 pt-4 text-sm">
      <div v-for="link in links" :key="link.label" class="flex items-center gap-2.5">
        <UIcon :name="link.icon" class="h-4 w-4 shrink-0 text-stone-400" />
        <a
          :href="link.href"
          target="_blank"
          rel="noopener"
          class="truncate font-medium text-stone-700 underline-offset-4 hover:underline"
        >
          {{ link.text }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StudentProfile } from '~/types/api';

const props = withDefaults(defineProps<{ profile: StudentProfile; name?: string }>(), {
  name: 'Студент',
});

const displayName = computed(() => props.name);
const subtitle = computed(() => {
  const parts: string[] = [];
  if (props.profile.university) parts.push(props.profile.university);
  if (props.profile.faculty) parts.push(props.profile.faculty);
  return parts.join(' · ') || null;
});

const meta = computed(() => {
  const rows: { icon: string; label: string; value: string }[] = [];
  if (props.profile.studyYear) rows.push({ icon: 'i-lucide-graduation-cap', label: 'Курс', value: `${props.profile.studyYear} курс` });
  if (props.profile.city) rows.push({ icon: 'i-lucide-map-pin', label: 'Город', value: props.profile.city });
  if (props.profile.telegram) rows.push({ icon: 'i-lucide-send', label: 'Telegram', value: props.profile.telegram });
  return rows;
});

const links = computed(() => {
  const out: { icon: string; label: string; href: string; text: string }[] = [];
  const withProtocol = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
  if (props.profile.website) out.push({ icon: 'i-lucide-globe', label: 'Сайт', href: withProtocol(props.profile.website), text: props.profile.website });
  if (props.profile.github) out.push({ icon: 'i-lucide-github', label: 'GitHub', href: withProtocol(props.profile.github), text: props.profile.github });
  if (props.profile.linkedin) out.push({ icon: 'i-lucide-linkedin', label: 'LinkedIn', href: withProtocol(props.profile.linkedin), text: props.profile.linkedin });
  return out;
});
</script>
