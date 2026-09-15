<template>
  <div>
    <h1 class="text-[26px] font-bold tracking-tight">Модерация</h1>
    <p class="mt-0.5 text-sm text-stone-500">Жалобы сообщества на записи</p>

    <EmptyState
      v-if="!auth.canModerate"
      icon="i-lucide-shield-check"
      title="Нет доступа"
      description="Раздел доступен только модераторам и администраторам."
    >
      <template #action>
        <UButton to="/feed" color="neutral" variant="soft">К ленте</UButton>
      </template>
    </EmptyState>

    <template v-else>
      <div class="mt-5 flex gap-1.5">
        <button
          v-for="opt in statusOptions"
          :key="opt.value ?? 'ALL'"
          type="button"
          class="rounded-full px-3 py-1.5 text-[13px] transition-colors"
          :class="filter === opt.value ? 'bg-stone-900 font-semibold text-white' : 'bg-white font-medium text-stone-500 ring-1 ring-stone-200 hover:text-stone-800'"
          @click="filter = opt.value"
        >
          {{ opt.label }}
        </button>
      </div>

      <div class="mt-4">
        <ErrorState v-if="error" @retry="load(true)" />

        <div v-else-if="pending && items.length === 0" aria-label="Загрузка очереди">
          <div v-for="i in 3" :key="i" class="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
            <USkeleton class="h-4 w-40" />
            <USkeleton class="mt-2 h-5 w-3/4" />
          </div>
        </div>

        <EmptyState
          v-else-if="items.length === 0"
          icon="i-lucide-shield-check"
          title="Очередь пуста"
          :description="filter ? 'В этом статусе жалоб нет.' : 'Жалоб пока нет — сообщество в порядке.'"
        />

        <div v-else class="space-y-3">
          <section
            v-for="report in items"
            :key="report.id"
            class="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70 sm:p-5"
          >
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span
                class="rounded-full px-2 py-0.5 font-semibold"
                :class="report.status === 'PENDING'
                  ? 'bg-amber-50 text-amber-700'
                  : report.status === 'RESOLVED'
                    ? 'bg-brand-50 text-brand-700'
                    : 'bg-stone-100 text-stone-500'"
              >
                {{ statusText(report.status) }}
              </span>
              <span class="font-medium text-stone-500">{{ reasonLabel(report.reason) }}</span>
              <span class="text-stone-300" aria-hidden="true">·</span>
              <time class="text-stone-400" :datetime="report.createdAt">{{ formatDate(report.createdAt) }}</time>
            </div>

            <p v-if="report.details" class="mt-2 text-sm leading-relaxed text-stone-700">{{ report.details }}</p>

            <NuxtLink
              v-if="report.content"
              :to="`/content/${report.content.id}`"
              class="mt-3 block rounded-xl bg-stone-50 px-3.5 py-3 ring-1 ring-stone-100 transition-colors hover:bg-stone-100"
            >
              <span class="block truncate text-sm font-semibold text-stone-900">{{ report.content.title }}</span>
              <span class="mt-0.5 block text-xs text-stone-400">{{ statusLabel(report.content.status) }} · открыть запись</span>
            </NuxtLink>

            <div v-if="report.status === 'PENDING'" class="mt-3 flex gap-2 border-t border-stone-100 pt-3">
              <UButton
                size="sm"
                color="primary"
                :loading="busyId === report.id"
                @click="decide(report, 'RESOLVED')"
              >
                Принять
              </UButton>
              <UButton
                size="sm"
                variant="soft"
                color="neutral"
                :loading="busyId === report.id"
                @click="decide(report, 'DISMISSED')"
              >
                Отклонить
              </UButton>
            </div>
          </section>
        </div>

        <div v-if="items.length > 0 && items.length < total" class="mt-5 text-center">
          <UButton variant="soft" color="neutral" :loading="moreBusy" @click="load(false)">Показать ещё</UButton>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Paged, ReportItem, ReportStatus } from '~/types/api';
import { apiErrorMessage, formatDate, reasonLabel } from '~/types/api';
import { statusLabel } from '~/utils/content-rules';

definePageMeta({ layout: 'default' });

const auth = useAuthStore();
const { call } = useApi();
const toast = useToast();

const filter = ref<ReportStatus | null>(null);
const statusOptions: { label: string; value: ReportStatus | null }[] = [
  { label: 'Все', value: null },
  { label: 'Ожидают', value: 'PENDING' },
  { label: 'Принятые', value: 'RESOLVED' },
  { label: 'Отклонённые', value: 'DISMISSED' },
];

const items = ref<ReportItem[]>([]);
const total = ref(0);
const pending = ref(false);
const error = ref(false);
const moreBusy = ref(false);
const busyId = ref<string | null>(null);

function statusText(s: ReportStatus) {
  return s === 'PENDING' ? 'Ожидает' : s === 'RESOLVED' ? 'Принята' : 'Отклонена';
}

async function load(reset: boolean) {
  await auth.init();
  if (!auth.isAuthenticated) {
    await navigateTo('/login');
    return;
  }
  if (!auth.canModerate) return;
  if (reset) {
    items.value = [];
    total.value = 0;
    pending.value = true;
    error.value = false;
  } else {
    moreBusy.value = true;
  }
  try {
    const query: Record<string, string> = { limit: '20', offset: String(reset ? 0 : items.value.length) };
    if (filter.value) query.status = filter.value;
    const res = await call<Paged<ReportItem>>(`/reports?${new URLSearchParams(query)}`);
    items.value = reset ? res.items : [...items.value, ...res.items];
    total.value = res.total;
  } catch (err) {
    if (reset) {
      const status = (err as { statusCode?: number })?.statusCode;
      if (status === 403) {
        toast.add({ title: 'У вас нет доступа к этому действию.', color: 'error' });
      }
      error.value = true;
    } else {
      toast.add({ title: apiErrorMessage(err), color: 'error' });
    }
  } finally {
    pending.value = false;
    moreBusy.value = false;
  }
}

watch(filter, () => load(true));

onMounted(async () => {
  if (!auth.user) await auth.fetchMe().catch(() => {});
  await load(true);
});

async function decide(report: ReportItem, status: ReportStatus) {
  busyId.value = report.id;
  try {
    await call(`/reports/${report.id}`, { method: 'PATCH', body: { status } });
    report.status = status;
    toast.add({
      title: status === 'RESOLVED' ? 'Жалоба принята' : 'Жалоба отклонена',
      description: 'Автор жалобы получит уведомление.',
      color: 'success',
    });
  } catch (err) {
    toast.add({ title: apiErrorMessage(err), color: 'error' });
  } finally {
    busyId.value = null;
  }
}
</script>
