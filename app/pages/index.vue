<script setup lang="ts">
import { DEMO_TRACKING_CODES } from '#shared/utils/demo-tracking-codes';

interface DemoLink {
  label: string;
  trackingCode: string;
}

const DEMO_ERROR_LINKS: DemoLink[] = [
  { label: '格式錯誤的連結', trackingCode: DEMO_TRACKING_CODES.malformed },
  { label: '不存在的追蹤碼', trackingCode: DEMO_TRACKING_CODES.unknown },
  { label: '已過期的連結', trackingCode: DEMO_TRACKING_CODES.expired },
];

const trackingPath = `/track/${DEMO_TRACKING_CODES.active}`;

useHead({ title: '模擬通知訊息' });
</script>

<template>
  <main class="min-h-dvh bg-sand px-6 pb-8 pt-12 text-stone-800">
    <div class="mx-auto flex max-w-md flex-col gap-6">
      <div class="flex flex-col items-center gap-2 text-center">
        <SimulationBadge>模擬畫面：物流寄來的訊息通知</SimulationBadge>
        <p class="text-sm text-stone-600">實際產品中，這則通知由物流現有系統寄出。</p>
      </div>
      <section class="flex min-h-120 flex-col overflow-hidden rounded-[28px] bg-white">
        <header class="flex flex-col items-center gap-1 border-b border-stone-100 px-5 pb-3 pt-5">
          <div
            class="flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand"
          >
            <IconTruck class="size-5" />
          </div>
          <p class="text-[13px] font-medium">彩虹物流</p>
        </header>
        <div class="flex-1 px-4 pb-6 pt-4">
          <p class="text-center text-xs text-stone-500">今天 09:12</p>
          <div
            class="mt-3 max-w-[85%] rounded-[20px] rounded-bl-md bg-stone-100 px-4 py-2.5 text-[15px] leading-relaxed"
          >
            物流通知：您有包裹今日會配送。點擊連結查看包裹配送進度：
            <NuxtLink
              :to="trackingPath"
              class="block break-all text-brand underline underline-offset-2"
            >
              {{ trackingPath }}
            </NuxtLink>
          </div>
        </div>
        <div class="px-4 pb-4" aria-hidden="true">
          <div class="rounded-full border border-stone-200 px-4 py-2 text-[15px] text-stone-400">
            訊息
          </div>
        </div>
      </section>
      <section class="rounded-[20px] border border-dashed border-stone-300 px-5 py-4">
        <p class="text-[15px] font-bold text-stone-800">Demo 用工具</p>
        <NuxtLink
          to="/simulator"
          class="mt-3 flex items-center justify-between rounded-xl border border-amber-300 bg-amber-100 px-4 py-3 text-[15px] font-bold text-amber-800"
        >
          開啟快遞員模擬工具
          <span aria-hidden="true">→</span>
        </NuxtLink>
        <ul class="mt-2 flex flex-col gap-2 text-[15px]">
          <li v-for="demoLink in DEMO_ERROR_LINKS" :key="demoLink.trackingCode">
            <NuxtLink
              :to="`/track/${demoLink.trackingCode}`"
              class="flex items-center justify-between rounded-xl bg-white px-4 py-3 font-medium text-brand-ink"
            >
              {{ demoLink.label }}
              <span aria-hidden="true">→</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
