<script setup lang="ts">
import type { LinkErrorKind } from '~/utils/tracking-status';

interface LinkErrorContent {
  title: string;
  reason: string;
  nextStep: string;
}

const LINK_ERROR_CONTENT: Record<LinkErrorKind, LinkErrorContent> = {
  invalid_format: {
    title: '這個追蹤連結有誤',
    reason: '連結可能不完整，或在複製時被改動了。',
    nextStep: '回到物流的通知訊息，重新點開完整的連結。',
  },
  not_found: {
    title: '找不到這筆包裹',
    reason: '這個連結沒有對應到任何包裹。',
    nextStep: '確認點開的是今天的通知訊息。連結沒有問題的話，請聯絡物流客服。',
  },
  expired: {
    title: '這個追蹤連結已過期',
    reason: '追蹤連結只在配送當天有效。',
    nextStep: '請改用物流最新寄出的通知訊息。',
  },
};

const props = defineProps<{
  kind: LinkErrorKind;
}>();

const linkErrorContent = computed(() => LINK_ERROR_CONTENT[props.kind]);
</script>

<template>
  <section class="flex flex-col" role="alert">
    <h1 class="text-[32px] font-black leading-tight">{{ linkErrorContent.title }}</h1>
    <p class="mt-3 text-[19px] leading-relaxed text-stone-700">{{ linkErrorContent.reason }}</p>
    <div class="mt-6 rounded-[20px] bg-brand-soft px-5 py-4 text-brand-ink">
      <p class="text-[15px] font-bold">接下來可以這樣做</p>
      <p class="mt-1.5 text-[15px] leading-relaxed">{{ linkErrorContent.nextStep }}</p>
    </div>
    <NuxtLink
      to="/"
      class="mt-6 rounded-[20px] bg-brand px-5 py-4 text-center font-bold text-white hover:bg-brand-ink"
    >
      回到通知訊息（模擬）
    </NuxtLink>
  </section>
</template>
