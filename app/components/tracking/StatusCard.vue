<script setup lang="ts">
import type { DisplayStatus } from '~/utils/tracking-status';
import { formatClockTime } from '~/utils/format-time';

const props = defineProps<{
  status: DisplayStatus;
  aheadCount: number;
  deliveredAt: string | null;
}>();

const deliveredTime = computed(() =>
  props.deliveredAt ? formatClockTime(new Date(props.deliveredAt)) : null,
);
</script>

<template>
  <section class="flex flex-col" aria-live="polite">
    <template v-if="status === 'in_transit'">
      <h1 class="text-[22px] font-bold leading-normal">
        快遞員還要先送<br />
        <span class="text-[64px] font-black leading-[1.15] tabular-nums text-brand">{{
          aheadCount
        }}</span>
        <span class="text-2xl"> 個地方，就到你家</span>
      </h1>
      <TrackingRouteCard class="mt-6" :ahead-count="aheadCount" />
      <p
        class="mt-4 rounded-[20px] bg-brand-soft px-5 py-4 text-[15px] leading-relaxed text-brand-ink"
      >
        不用一直守在門口。頁面開著會自己更新，剩一兩個地方時再準備就好。
      </p>
    </template>
    <template v-else-if="status === 'next_up'">
      <h1 class="text-[44px] font-black leading-tight text-brand">下一個就是你</h1>
      <p class="mt-3 text-[19px] leading-relaxed text-stone-700">
        快遞員送完手上這個地方，就會到你家。
      </p>
      <TrackingRouteCard class="mt-6" :ahead-count="0" />
      <div class="mt-4 rounded-[20px] bg-brand px-5 py-4 text-white">
        <p class="font-bold">現在可以準備收件了</p>
        <p class="mt-1.5 text-[15px] leading-relaxed">
          留意門鈴和手機來電。大型包裹記得先清出門口的空間。
        </p>
      </div>
    </template>
    <template v-else-if="status === 'delivered'">
      <span class="flex size-18 items-center justify-center rounded-full bg-brand text-white">
        <IconCheck class="size-9" />
      </span>
      <h1 class="mt-5 text-[44px] font-black leading-tight">已送達</h1>
      <p class="mt-3 text-[19px] leading-relaxed text-stone-700">
        包裹已經送到你家，謝謝你今天的等候。
      </p>
      <div class="mt-7 flex items-center gap-4 rounded-[28px] bg-white p-5">
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full bg-stone-800 text-white"
        >
          <IconHouse class="size-4.5" />
        </span>
        <span class="flex flex-col">
          <span class="text-[17px] font-bold">{{
            deliveredTime ? `${deliveredTime} 送達` : '已送達'
          }}</span>
          <span class="text-[13px] text-stone-600">快遞員已離開你家</span>
        </span>
      </div>
      <div class="mt-4 rounded-[20px] bg-brand-soft px-5 py-4 text-brand-ink">
        <p class="text-[15px] font-bold">沒看到包裹？</p>
        <p class="mt-1.5 text-[15px] leading-relaxed">
          先看看門口或社區管理室。還是找不到的話，請聯絡物流客服。
        </p>
      </div>
    </template>
    <template v-else>
      <h1 class="text-[44px] font-black leading-tight">今天沒送到</h1>
      <p class="mt-3 text-[19px] leading-relaxed text-stone-700">你的包裹今天不會再配送了。</p>
      <div class="mt-6 rounded-[20px] bg-brand-soft px-5 py-4 text-brand-ink">
        <p class="text-[15px] font-bold">接下來會怎樣</p>
        <p class="mt-1.5 text-[15px] leading-relaxed">
          物流會再通知你之後的配送安排，不用一直開著這個頁面。有疑問請聯絡物流客服。
        </p>
      </div>
    </template>
  </section>
</template>
