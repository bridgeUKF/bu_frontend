<template>
  <div
    v-if="status === 'down'"
    class="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-[13px] font-medium text-amber-900"
    role="alert"
  >
    Сервер временно недоступен — часть функций может не работать.
  </div>
</template>

<script setup lang="ts">
const { status, check } = useHealth();

onMounted(() => {
  check();
});
</script>
