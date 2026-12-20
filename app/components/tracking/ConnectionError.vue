<script setup lang="ts">
import { formatClockTime } from '~/utils/format-time';

const props = defineProps<{
  isRetrying: boolean;
  lastCheckedAt: Date | null;
}>();

const emit = defineEmits<{
  retry: [];
}>();

const lastCheckedTime = computed(() =>
  props.lastCheckedAt ? formatClockTime(props.lastCheckedAt) : null,
);
</script>

<template>
  <section class="rounded-[20px] bg-rose-50 px-5 py-4 text-rose-900" role="alert">
    <p class="font-bold">目前無法更新進度</p>
    <p class="mt-1.5 text-[15px] leading-relaxed">
      <template v-if="lastCheckedTime">
        畫面停在 {{ lastCheckedTime }} 的進度，可能不是最新的。
      </template>
      <template v-else>暫時拿不到配送進度。</template>
      系統會自動重試，也可以確認網路後按「立即重試」。
    </p>
    <button
      type="button"
      class="mt-3 rounded-full bg-rose-700 px-5 py-2 text-[15px] font-bold text-white hover:bg-rose-800 disabled:opacity-60"
      :disabled="isRetrying"
      @click="emit('retry')"
    >
      {{ isRetrying ? '重試中…' : '立即重試' }}
    </button>
  </section>
</template>
