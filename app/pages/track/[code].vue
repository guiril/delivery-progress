<script setup lang="ts">
import { formatClockTime } from '~/utils/format-time';
import { isLinkError, resolveDisplayStatus } from '~/utils/tracking-status';

useHead({ title: '今日包裹配送進度' });

const route = useRoute();
const codeParam = route.params.code;
const trackingCode = typeof codeParam === 'string' ? codeParam : '';

const {
  snapshot,
  errorKind,
  isLoading,
  isFetching,
  lastCheckedAt,
  orderChange,
  retryNow,
  dismissOrderChange,
} = useTrackingPolling(trackingCode);

const linkErrorKind = computed(() => (isLinkError(errorKind.value) ? errorKind.value : null));
const hasConnectionError = computed(() => errorKind.value === 'network');

const displayStatus = computed(() =>
  snapshot.value ? resolveDisplayStatus(snapshot.value) : null,
);

const isFinished = computed(
  () => displayStatus.value === 'delivered' || displayStatus.value === 'not_delivered_today',
);

const headerGreeting = computed(() =>
  isFinished.value || !snapshot.value ? '今日宅配' : '嗨，你的包裹今天會到',
);

const headerStatus = computed(() => {
  if (displayStatus.value === 'delivered') return '配送已完成';
  if (displayStatus.value === 'not_delivered_today') return '今天不會再配送';

  return lastCheckedAt.value ? `${formatClockTime(lastCheckedAt.value)} 更新` : '';
});
</script>

<template>
  <main class="min-h-dvh bg-sand px-6 pb-8 pt-12 text-stone-800">
    <div class="mx-auto flex min-h-[calc(100dvh-5rem)] max-w-md flex-col">
      <header class="flex items-center justify-between gap-2 text-[13px] text-stone-600">
        <span class="font-medium">{{ headerGreeting }}</span>
        <span>{{ headerStatus }}</span>
      </header>
      <div class="mt-5 flex flex-col gap-4">
        <TrackingLoadingCard v-if="isLoading" />
        <TrackingLinkError v-else-if="linkErrorKind" :kind="linkErrorKind" />
        <template v-else>
          <TrackingConnectionError
            v-if="hasConnectionError"
            :is-retrying="isFetching"
            :last-checked-at="lastCheckedAt"
            @retry="retryNow"
          />
          <TrackingOrderChangedNotice
            v-if="orderChange"
            :previous-ahead-count="orderChange.previousAheadCount"
            :current-ahead-count="orderChange.currentAheadCount"
            @dismiss="dismissOrderChange"
          />
          <TrackingStatusCard
            v-if="snapshot && displayStatus"
            :status="displayStatus"
            :ahead-count="snapshot.aheadCount"
            :delivered-at="snapshot.deliveredAt"
          />
        </template>
      </div>
      <footer class="mt-auto pt-8 text-center text-xs leading-relaxed text-stone-600">
        <p v-if="isFinished">頁面不再自動更新</p>
        <p>Demo：配送資料為模擬</p>
      </footer>
    </div>
  </main>
</template>
