<script setup lang="ts">
import type { SimulatorState, SimulatorStop } from '#shared/types/tracking';
import { DEMO_TRACKING_CODES } from '#shared/utils/demo-tracking-codes';

type SimulatorAction = 'deliver' | 'reorder' | 'skip-recipient' | 'end-day' | 'reset';

interface ActionButton {
  action: SimulatorAction;
  label: string;
  hint: string;
}

const PRIMARY_ACTION: ActionButton = {
  action: 'deliver',
  label: '送完一個地方',
  hint: '依順序送完下一個地方',
};

const EXCEPTION_ACTIONS: ActionButton[] = [
  { action: 'reorder', label: '調整順序', hint: '在收件人前面插入一個地方' },
  { action: 'skip-recipient', label: '今天不送這位收件人', hint: '例如收件人要求改期' },
  { action: 'end-day', label: '結束今日配送', hint: '還沒送到的地方今天都不送' },
];

const trackingPath = `/track/${DEMO_TRACKING_CODES.active}`;

useHead({ title: '快遞員模擬工具' });

const { data: simulatorState, error: loadError } =
  await useFetch<SimulatorState>('/api/simulator/state');

const actionError = ref('');
const isSubmitting = ref(false);

const recipientSummary = computed(() => {
  const stops = simulatorState.value?.stops ?? [];
  const recipientIndex = stops.findIndex((stop) => stop.isDemoRecipient);
  const recipientStop = stops[recipientIndex];

  if (!recipientStop) return '找不到 Demo 收件人';
  if (recipientStop.delivered) return 'Demo 收件人：已送達';
  if (recipientStop.skippedToday) return 'Demo 收件人：今天沒送到（今天不送這位收件人）';

  const aheadCount = stops.slice(0, recipientIndex).filter((stop) => !stop.delivered).length;

  return simulatorState.value?.dayEnded
    ? `Demo 收件人：今天沒送到（前面還剩 ${aheadCount} 個地方）`
    : `Demo 收件人：前面還有 ${aheadCount} 個地方`;
});

const resolveStopDotClass = (stop: SimulatorStop) => {
  if (stop.delivered) return 'text-slate-600 line-through ring-1 ring-slate-700';
  if (stop.skippedToday) return 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/60';
  if (stop.isDemoRecipient) return 'bg-sky-500 text-white ring-4 ring-sky-500/30';

  return 'bg-slate-600 text-white';
};

const describeStop = (stop: SimulatorStop) => {
  const stopName = stop.isDemoRecipient ? 'Demo 收件人' : '其他地方';

  if (stop.delivered) return `第 ${stop.position} 站，${stopName}，已送達`;
  if (stop.skippedToday) return `第 ${stop.position} 站，${stopName}，今天不送`;

  return `第 ${stop.position} 站，${stopName}，還沒送`;
};

const runSimulatorRequest = async (request: () => Promise<SimulatorState>) => {
  isSubmitting.value = true;
  actionError.value = '';

  try {
    simulatorState.value = await request();
  } catch {
    actionError.value = '操作失敗，請稍後再試。';
  } finally {
    isSubmitting.value = false;
  }
};

const runAction = (action: SimulatorAction) =>
  runSimulatorRequest(() => $fetch<SimulatorState>(`/api/simulator/${action}`, { method: 'POST' }));

const toggleConnectionFailure = () =>
  runSimulatorRequest(() =>
    $fetch<SimulatorState>('/api/simulator/connection-failure', {
      method: 'POST',
      body: {
        enabled: !simulatorState.value?.connectionFailure,
      },
    }),
  );
</script>

<template>
  <main class="min-h-dvh bg-slate-950 px-4 py-6 text-slate-200 sm:py-12">
    <div class="mx-auto flex max-w-2xl flex-col gap-6">
      <header class="flex flex-col items-start gap-3">
        <SimulationBadge>模擬工具・僅供 Demo，不是收件人會看到的功能</SimulationBadge>
        <h1 class="text-3xl font-black tracking-tight text-white">快遞員模擬工具</h1>
        <p class="text-sm leading-relaxed text-slate-400">
          用另一個分頁開啟
          <NuxtLink
            :to="trackingPath"
            target="_blank"
            class="font-medium text-sky-400 underline underline-offset-2"
            >收件人追蹤頁</NuxtLink
          >，在這裡按下按鈕後，追蹤頁會在幾秒內自動更新。
        </p>
      </header>
      <p
        v-if="loadError"
        class="rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-300 ring-1 ring-rose-500/30"
        role="alert"
      >
        無法載入模擬資料，請重新整理頁面。
      </p>
      <template v-else-if="simulatorState">
        <section class="rounded-3xl bg-slate-900 p-5 ring-1 ring-white/10 sm:p-6">
          <h2 class="text-xs font-semibold uppercase tracking-widest text-slate-500">
            今日配送順序
          </h2>
          <p class="mt-2 text-xl font-bold text-white">{{ recipientSummary }}</p>
          <ol class="mt-5 flex flex-wrap gap-2">
            <li
              v-for="stop in simulatorState.stops"
              :key="stop.position"
              class="flex size-10 items-center justify-center rounded-full text-sm font-semibold"
              :class="resolveStopDotClass(stop)"
            >
              <span aria-hidden="true">{{ stop.position }}</span>
              <span class="sr-only">{{ describeStop(stop) }}</span>
            </li>
          </ol>
          <ul class="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400" aria-hidden="true">
            <li class="flex items-center gap-1.5">
              <span class="size-2.5 rounded-full bg-sky-500" />Demo 收件人
            </li>
            <li class="flex items-center gap-1.5">
              <span class="size-2.5 rounded-full bg-slate-600" />還沒送
            </li>
            <li class="flex items-center gap-1.5">
              <span class="size-2.5 rounded-full ring-1 ring-slate-600" />已送達
            </li>
            <li class="flex items-center gap-1.5">
              <span class="size-2.5 rounded-full ring-1 ring-amber-400" />今天不送
            </li>
          </ul>
          <p v-if="simulatorState.dayEnded" class="mt-4 text-sm text-amber-300">
            今日配送已結束，按「重設 Demo 資料」可以重新開始。
          </p>
        </section>
        <section class="flex flex-col gap-3">
          <button
            type="button"
            class="flex flex-col items-start rounded-2xl bg-sky-500 px-5 py-4 text-left text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
            :disabled="isSubmitting"
            @click="runAction(PRIMARY_ACTION.action)"
          >
            <span class="text-lg font-bold">{{ PRIMARY_ACTION.label }}</span>
            <span class="text-sm text-slate-900/70">{{ PRIMARY_ACTION.hint }}</span>
          </button>
          <div class="grid gap-3 sm:grid-cols-3">
            <button
              v-for="actionButton in EXCEPTION_ACTIONS"
              :key="actionButton.action"
              type="button"
              class="flex flex-col items-start rounded-2xl bg-slate-900 px-4 py-3 text-left ring-1 ring-white/10 transition hover:bg-slate-800 disabled:opacity-50"
              :disabled="isSubmitting"
              @click="runAction(actionButton.action)"
            >
              <span class="font-semibold text-white">{{ actionButton.label }}</span>
              <span class="mt-0.5 text-xs leading-relaxed text-slate-400">{{
                actionButton.hint
              }}</span>
            </button>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              class="rounded-2xl px-4 py-3 text-sm font-semibold ring-1 transition disabled:opacity-50"
              :class="
                simulatorState.connectionFailure
                  ? 'bg-rose-500 text-white ring-rose-500 hover:bg-rose-400'
                  : 'bg-transparent text-rose-300 ring-rose-500/40 hover:bg-rose-500/10'
              "
              :disabled="isSubmitting"
              @click="toggleConnectionFailure"
            >
              {{ simulatorState.connectionFailure ? '恢復連線' : '模擬連線中斷' }}
            </button>
            <button
              type="button"
              class="rounded-2xl px-4 py-3 text-sm font-semibold text-slate-400 ring-1 ring-white/10 transition hover:bg-white/5 hover:text-slate-200 disabled:opacity-50"
              :disabled="isSubmitting"
              @click="runAction('reset')"
            >
              重設 Demo 資料
            </button>
          </div>
          <p v-if="actionError" class="text-sm text-rose-300" role="alert">
            {{ actionError }}
          </p>
        </section>
      </template>
    </div>
  </main>
</template>
