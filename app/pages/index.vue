<template>
  <div>
    
    <section class="bg-paper">
      <div class="mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-28 sm:px-6 sm:pt-32 lg:grid-cols-12 lg:gap-6 lg:pb-20">
        <div class="lg:col-span-7">
          <p class="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-stone-500">
            <UIcon name="i-lucide-map-pin" class="h-4 w-4 text-brand-600" />
            Сообщество студентов из СНГ в Словакии
          </p>
          <h1 class="mt-5 text-[clamp(3rem,7.5vw,5.75rem)] font-bold leading-[1.0] tracking-tight">
            Словакия<br />
            становится <span class="text-brand-600">проще.</span>
          </h1>
          <p class="mt-6 max-w-md text-[16px] leading-relaxed text-stone-600 sm:text-[17px]">
            Учёба, жильё и новая жизнь после переезда — на опыте тех,
            кто уже прошёл этот путь.
          </p>
          <div class="mt-8 flex flex-wrap gap-2.5">
            <template v-if="auth.isAuthenticated">
              <UButton to="/feed" color="primary" size="xl">Открыть главную</UButton>
            </template>
            <template v-else>
              <UButton to="/register" color="primary" size="xl">Создать аккаунт</UButton>
              <UButton to="/login" variant="soft" color="neutral" size="xl">Войти</UButton>
            </template>
          </div>
          <p class="mt-6 text-sm text-stone-400">
            От «я только приехал» — до «я здесь свой».
          </p>
        </div>

        
        <div class="lg:col-span-5 lg:pl-10">
          <div class="flex h-full flex-col justify-end gap-0 lg:items-end lg:text-right">
            <p class="text-[13px] font-medium uppercase tracking-[0.08em] text-stone-400">Твой путь</p>
            <ol class="relative mt-4 space-y-5 border-l-2 border-stone-300 pl-5 lg:border-l-0 lg:border-r-2 lg:pl-0 lg:pr-5">
              <li
                v-for="stop in journey"
                :key="stop.name"
                class="relative"
              >
                <span
                  class="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full lg:-right-[27px] lg:left-auto"
                  :class="stop.active ? 'bg-brand-500' : 'bg-stone-300'"
                  aria-hidden="true"
                />
                <p class="text-sm" :class="stop.active ? 'text-stone-500' : 'text-stone-400'">{{ stop.note }}</p>
                <p
                  class="text-xl font-bold tracking-tight"
                  :class="stop.active ? 'text-stone-900' : 'text-stone-400'"
                >
                  {{ stop.name }}
                </p>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>

    
    <section class="bg-white">
      <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <h2 class="max-w-md text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold leading-tight tracking-tight">
            С чем помогает BridgeU
          </h2>
          <p class="max-w-sm text-sm leading-relaxed text-stone-500">
            Нажми на тему — откроется живая выдача по опыту студентов.
          </p>
        </div>

        <div class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <NuxtLink
            v-for="topic in topics"
            :key="topic.query"
            :to="`/search?q=${encodeURIComponent(topic.query)}`"
            class="group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-2xl bg-stone-100 p-5 transition-colors hover:bg-brand-500 sm:min-h-52 sm:p-6"
            :class="topic.span"
          >
            <UIcon :name="topic.icon" class="h-7 w-7 text-brand-600 transition-colors group-hover:text-white" />
            <span>
              <span class="block text-[22px] font-bold tracking-tight transition-colors group-hover:text-white sm:text-2xl">
                {{ topic.title }}
              </span>
              <span class="mt-1 block max-w-xs text-sm leading-relaxed text-stone-500 transition-colors group-hover:text-white/85">
                {{ topic.description }}
              </span>
              <span class="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-stone-700 transition-colors group-hover:text-white">
                Читать
                <UIcon name="i-lucide-arrow-right" class="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </span>
          </NuxtLink>
        </div>
      </div>
    </section>

    
    <section class="bg-brand-950 text-white">
      <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <p class="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-300">
          Сообщество
        </p>
        <h2 class="mt-3 max-w-xl text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold leading-tight tracking-tight">
          Написано студентами, а не редакцией
        </h2>
        <div class="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
          <div v-for="format in formats" :key="format.title" class="border-t border-white/15 pt-5">
            <p class="text-[26px] font-bold tracking-tight">{{ format.title }}</p>
            <p class="mt-2 text-sm leading-relaxed text-white/70">{{ format.description }}</p>
          </div>
        </div>
        <div class="mt-10 flex flex-wrap items-center gap-4">
          <UButton v-if="!auth.isAuthenticated" to="/register" color="neutral" variant="solid" size="xl" class="bg-white text-stone-900 hover:bg-stone-100">
            Присоединиться
          </UButton>
          <UButton v-else to="/feed" color="neutral" variant="solid" size="xl" class="bg-white text-stone-900 hover:bg-stone-100">
            Открыть главную
          </UButton>
          <p class="text-sm text-white/60">Это бесплатно. Нужны только email, имя и пароль.</p>
        </div>
      </div>
    </section>

    
    <section class="bg-white">
      <div class="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 class="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-tight">Частые вопросы</h2>
        <UAccordion :items="faq" class="mt-6" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'landing' });

const auth = useAuthStore();

const journey = [
  { name: 'СНГ', note: 'откуда', active: false },
  { name: 'Переезд', note: 'первые недели', active: false },
  { name: 'Словакия', note: 'новая жизнь', active: true },
];



const topics = [
  {
    icon: 'i-lucide-house', title: 'Жильё',
    description: 'Общежития, аренда, районы — где жить и сколько стоит.',
    query: 'жильё', span: 'sm:col-span-2 sm:row-span-1 lg:col-span-2',
  },
  {
    icon: 'i-lucide-graduation-cap', title: 'Учёба',
    description: 'Сессия, кредиты, экзамены.',
    query: 'учёба', span: '',
  },
  {
    icon: 'i-lucide-file-text', title: 'Документы',
    description: 'ВНЖ, виза, страховка.',
    query: 'документы', span: '',
  },
  {
    icon: 'i-lucide-bus', title: 'Транспорт',
    description: 'Проездные и поезда между городами.',
    query: 'транспорт', span: '',
  },
  {
    icon: 'i-lucide-shopping-basket', title: 'Город и быт',
    description: 'Магазины, банки, SIM-карты.',
    query: 'город', span: '',
  },
  {
    icon: 'i-lucide-languages', title: 'Язык',
    description: 'Словацкий с нуля.',
    query: 'язык', span: 'sm:col-span-2 lg:col-span-2',
  },
];

const formats = [
  { title: 'Статьи', description: 'Разборы тем: от поступления до первой работы.' },
  { title: 'Гайды', description: 'Пошаговые инструкции: документы, жильё, быт.' },
  { title: 'Заметки', description: 'Короткий опыт и находки everyday life.' },
];

const faq = [
  {
    label: 'Что такое BridgeU?',
    content: 'Сообщество студентов из СНГ, которые живут и учатся в Словакии. Делимся опытом: учёба, жильё, документы, быт — и помогаем новичкам освоиться.',
  },
  {
    label: 'Я только планирую переезд — мне сюда?',
    content: 'Да. Здесь опыт тех, кто уже переехал: с чего начать, какие документы готовить и чего ждать в первые месяцы.',
  },
  {
    label: 'Это бесплатно?',
    content: 'Да. Регистрация и все разделы бесплатны.',
  },
  {
    label: 'Кто делится опытом?',
    content: 'Обычные студенты. Любой участник может поделиться статьёй, гайдом или заметкой, а сообщество оценивает полезное.',
  },
  {
    label: 'Что будет с моими данными?',
    content: 'Пароль хранится как необратимый хеш, токен доступа — только в памяти вкладки. Выйти можно из одной сессии или сразу из всех.',
  },
];
</script>
