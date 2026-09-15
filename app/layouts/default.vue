<template>
  <div class="min-h-screen bg-stone-50 text-stone-900">
    <HealthBanner />

    <div class="mx-auto flex min-h-screen max-w-6xl">
      
      <aside class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col px-4 py-6 lg:flex">
        <AppLogo />
        <nav class="mt-8 flex flex-col gap-0.5" aria-label="Основная навигация">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="group flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors"
            :class="isActive(item.to)
              ? 'bg-white font-semibold text-stone-900 shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-stone-200'
              : 'font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-800'"
          >
            <UIcon
              :name="item.icon"
              class="h-[18px] w-[18px]"
              :class="isActive(item.to) ? 'text-brand-600' : 'text-stone-400 group-hover:text-stone-500'"
            />
            {{ item.label }}
            <span
              v-if="item.badge"
              class="ml-auto min-w-5 rounded-full bg-brand-500 px-1.5 py-0.5 text-center text-[11px] font-bold text-white"
            >
              {{ item.badge }}
            </span>
          </NuxtLink>
        </nav>
        <div class="mt-auto">
          <div v-if="auth.isAuthenticated" class="flex items-center gap-2.5 px-1 py-1">
            <NuxtLink to="/profile" class="flex min-w-0 flex-1 items-center gap-2.5">
              <UAvatar :src="avatarUrl || undefined" :alt="displayName" size="sm" />
              <span class="truncate text-[13px] font-semibold">{{ displayName }}</span>
            </NuxtLink>
            <UButton
              variant="ghost"
              color="neutral"
              size="xs"
              icon="i-lucide-log-out"
              aria-label="Выйти"
              @click="onLogout"
            />
          </div>
          <div v-else class="flex flex-col gap-2">
            <UButton to="/login" variant="soft" color="neutral" block>Войти</UButton>
            <UButton to="/register" color="primary" block>Регистрация</UButton>
          </div>
        </div>
      </aside>

      
      <div class="min-w-0 flex-1">
        
        <header class="sticky top-0 z-20 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur lg:hidden">
          <div class="flex items-center justify-between px-4 py-3">
            <AppLogo />
            <div class="flex items-center gap-1">
              <UButton
                v-if="auth.isAuthenticated"
                to="/notifications"
                variant="ghost"
                color="neutral"
                icon="i-lucide-bell"
                aria-label="Уведомления"
              />
              <UAvatar
                v-if="auth.isAuthenticated"
                :src="avatarUrl || undefined"
                :alt="displayName"
                size="xs"
                class="cursor-pointer"
                @click="navigateTo('/profile')"
              />
              <UButton v-else to="/login" variant="ghost" color="neutral" size="sm">Войти</UButton>
            </div>
          </div>
        </header>

        <main class="mx-auto w-full max-w-2xl px-4 pb-28 pt-6 sm:pt-8 lg:pb-16">
          <slot />
        </main>
      </div>
    </div>

    
    <nav
      class="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      aria-label="Основная навигация"
    >
      <div class="mx-auto grid max-w-2xl grid-cols-5 px-1">
        <NuxtLink
          v-for="item in mobileNav"
          :key="item.to"
          :to="item.to"
          class="relative flex flex-col items-center gap-0.5 rounded-lg px-1 py-2 text-[11px] transition-colors"
          :class="isActive(item.to) ? 'font-semibold text-stone-900' : 'font-medium text-stone-400'"
        >
          <UIcon
            :name="item.icon"
            class="h-[22px] w-[22px]"
            :class="isActive(item.to) ? 'text-brand-600' : ''"
          />
          {{ item.label }}
          <span
            v-if="item.badge"
            class="absolute right-1/2 top-0.5 mr-[-18px] min-w-4 rounded-full bg-brand-500 px-1 text-center text-[10px] font-bold leading-4 text-white"
          >
            {{ item.badge }}
          </span>
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const auth = useAuthStore();
const notifications = useNotificationsStore();
const profileCache = useProfileCache();

const unread = computed(() => (notifications.unreadCount > 9 ? '9+' : String(notifications.unreadCount)));
const hasUnread = computed(() => notifications.unreadCount > 0);

const baseNav = [
  { to: '/feed', label: 'Главная', icon: 'i-lucide-house' },
  { to: '/search', label: 'Поиск', icon: 'i-lucide-search' },
  { to: '/favorites', label: 'Избранное', icon: 'i-lucide-bookmark' },
  { to: '/notifications', label: 'Уведомления', icon: 'i-lucide-bell' },
  { to: '/profile', label: 'Профиль', icon: 'i-lucide-user-round' },
];

interface NavItem { to: string; label: string; icon: string; badge: string | null }

const nav = computed<NavItem[]>(() => {
  const items: NavItem[] = baseNav.map((n) => ({
    ...n,
    badge: n.to === '/notifications' && hasUnread.value ? unread.value : null,
  }));
  if (auth.canModerate) {
    items.push({ to: '/moderation', label: 'Модерация', icon: 'i-lucide-shield-check', badge: null });
  }
  return items;
});

const mobileNav = computed<NavItem[]>(() => nav.value.filter((n) => n.to !== '/moderation'));

const displayName = computed(() =>
  auth.user ? `${auth.user.firstName} ${auth.user.lastName}` : 'Профиль',
);
const avatarUrl = computed(() => profileCache.avatarUrl);

function isActive(to: string) {
  if (to === '/profile') return route.path === '/profile' || route.path.startsWith('/profile/');
  return route.path === to || route.path.startsWith(`${to}/`);
}

async function onLogout() {
  await auth.logout();
  profileCache.clear();
  await navigateTo('/');
}

onMounted(async () => {
  await auth.init();
  if (auth.isAuthenticated) {
    if (!auth.user) await auth.fetchMe().catch(() => {});
    await profileCache.fetchMine().catch(() => {});
    await notifications.fetch().catch(() => {});
  }
});
</script>
