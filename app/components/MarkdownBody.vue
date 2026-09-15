<template>
  <div class="md-body" v-html="html" />
</template>

<script setup lang="ts">
import { renderMarkdown } from '~/utils/markdown';

const props = defineProps<{ source: string }>();
const html = computed(() => renderMarkdown(props.source));
</script>

<style scoped>
.md-body {
  font-size: 15px;
  line-height: 1.75;
  color: var(--color-stone-800);
  overflow-wrap: break-word;
}
.md-body :deep(h1),
.md-body :deep(h2),
.md-body :deep(h3) {
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--color-stone-900);
  margin: 1.25em 0 0.5em;
  line-height: 1.25;
}
.md-body :deep(h1) { font-size: 1.4em; }
.md-body :deep(h2) { font-size: 1.2em; }
.md-body :deep(h3) { font-size: 1.05em; }
.md-body :deep(p) { margin: 0.75em 0; }
.md-body :deep(p:first-child) { margin-top: 0; }
.md-body :deep(ul),
.md-body :deep(ol) {
  margin: 0.75em 0;
  padding-left: 1.4em;
}
.md-body :deep(ul) { list-style: disc; }
.md-body :deep(ol) { list-style: decimal; }
.md-body :deep(li) { margin: 0.3em 0; }
.md-body :deep(blockquote) {
  margin: 0.9em 0;
  padding-left: 0.9em;
  border-left: 3px solid var(--color-brand-300);
  color: var(--color-stone-600);
}
.md-body :deep(a) {
  color: var(--color-brand-700);
  font-weight: 500;
  text-underline-offset: 3px;
}
.md-body :deep(a:hover) { text-decoration: underline; }
.md-body :deep(code) {
  font-size: 0.88em;
  background: var(--color-stone-100);
  border-radius: 6px;
  padding: 0.15em 0.4em;
}
.md-body :deep(pre) {
  background: var(--color-stone-100);
  border-radius: 12px;
  padding: 0.9em 1.1em;
  overflow-x: auto;
  margin: 0.9em 0;
}
.md-body :deep(pre code) {
  background: none;
  padding: 0;
}
.md-body :deep(img) {
  border-radius: 12px;
  max-width: 100%;
}
.md-body :deep(hr) {
  border: none;
  border-top: 1px solid var(--color-stone-200);
  margin: 1.4em 0;
}
</style>
