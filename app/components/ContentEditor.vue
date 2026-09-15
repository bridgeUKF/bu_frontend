<template>
  <div ref="root">
    <div class="flex items-center gap-1 border-b border-stone-200" role="tablist" aria-label="Режим редактора">
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'write'"
        class="relative px-3 py-2 text-sm transition-colors"
        :class="tab === 'write' ? 'font-semibold text-stone-900' : 'font-medium text-stone-400 hover:text-stone-600'"
        @click="tab = 'write'"
      >
        Написать
        <span v-if="tab === 'write'" class="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500" />
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="tab === 'preview'"
        class="relative px-3 py-2 text-sm transition-colors"
        :class="tab === 'preview' ? 'font-semibold text-stone-900' : 'font-medium text-stone-400 hover:text-stone-600'"
        @click="tab = 'preview'"
      >
        Просмотр
        <span v-if="tab === 'preview'" class="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500" />
      </button>
    </div>

    <div v-if="tab === 'write'">
      <div class="flex flex-wrap gap-0.5 border-b border-stone-100 py-1.5" role="toolbar" aria-label="Форматирование">
        <UButton
          v-for="tool in tools"
          :key="tool.name"
          variant="ghost"
          color="neutral"
          size="xs"
          :icon="tool.icon"
          :aria-label="tool.label"
          :title="tool.label"
          @click="applyTool(tool)"
        />
      </div>
      <UTextarea
        :model-value="modelValue"
        :rows="12"
        placeholder="Расскажите историю… Поддерживается разметка: **жирно**, ## заголовок, - список"
        class="w-full"
        @update:model-value="emit('update:modelValue', $event)"
        @blur="emit('blur')"
      />
    </div>
    <div v-else class="min-h-40 rounded-b-2xl px-1 py-4">
      <MarkdownBody v-if="modelValue.trim()" :source="modelValue" />
      <p v-else class="text-sm text-stone-400">Пока пусто — напишите что-нибудь.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ modelValue: string }>();
const emit = defineEmits<{ 'update:modelValue': [v: string]; blur: [] }>();

const tab = ref<'write' | 'preview'>('write');
const root = useTemplateRef<HTMLElement>('root');

function area(): HTMLTextAreaElement | null {
  return root.value?.querySelector('textarea') ?? null;
}

interface Tool {
  name: string;
  label: string;
  icon: string;
  apply: (sel: string) => { text: string; cursor: number };
}

function wrap(sel: string, marker: string) {
  const text = sel ? `${marker}${sel}${marker}` : `${marker}текст${marker}`;
  return { text, cursor: sel ? 0 : marker.length };
}

const tools: Tool[] = [
  { name: 'bold', label: 'Жирный', icon: 'i-lucide-bold', apply: (s) => wrap(s, '**') },
  { name: 'italic', label: 'Курсив', icon: 'i-lucide-italic', apply: (s) => wrap(s, '*') },
  {
    name: 'heading', label: 'Заголовок', icon: 'i-lucide-heading-2',
    apply: (s) => ({ text: s ? `## ${s}` : '## Заголовок', cursor: 0 }),
  },
  {
    name: 'list', label: 'Список', icon: 'i-lucide-list',
    apply: (s) => ({ text: s ? s.split('\n').map((l) => `- ${l}`).join('\n') : '- Пункт', cursor: 0 }),
  },
  {
    name: 'quote', label: 'Цитата', icon: 'i-lucide-text-quote',
    apply: (s) => ({ text: s ? s.split('\n').map((l) => `> ${l}`).join('\n') : '> Цитата', cursor: 0 }),
  },
  {
    name: 'link', label: 'Ссылка', icon: 'i-lucide-link',
    apply: (s) => ({ text: s ? `[${s}](https://)` : '[Текст](https://)', cursor: 0 }),
  },
];

function applyTool(tool: Tool) {
  const el = area();
  const value = props.modelValue;
  if (!el) {
    emit('update:modelValue', `${value}${value.endsWith('\n') || !value ? '' : '\n'}${tool.apply('').text}`);
    return;
  }
  const start = el.selectionStart ?? value.length;
  const end = el.selectionEnd ?? value.length;
  const sel = value.slice(start, end);
  const { text } = tool.apply(sel);
  const next = value.slice(0, start) + text + value.slice(end);
  emit('update:modelValue', next);
  requestAnimationFrame(() => {
    el.focus();
    const pos = start + text.length;
    el.setSelectionRange(pos, pos);
  });
}
</script>
