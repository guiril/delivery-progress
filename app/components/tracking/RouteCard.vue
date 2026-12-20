<script setup lang="ts">
const MAX_VISIBLE_STOPS = 5;

const props = defineProps<{
  aheadCount: number;
}>();

const isNextUp = computed(() => props.aheadCount === 0);
const isCollapsed = computed(() => props.aheadCount > MAX_VISIBLE_STOPS);
const visibleStops = computed(() => {
  if (isCollapsed.value) {
    return [];
  }
  return Array.from({ length: props.aheadCount }, (_value, stopIndex) => ({
    key: stopIndex,
    isLast: stopIndex === props.aheadCount - 1,
  }));
});
</script>

<template>
  <div class="rounded-[28px] bg-white px-5 py-6">
    <div class="relative">
      <div
        class="absolute left-3.75 top-7 w-0.5"
        :class="isNextUp ? 'bottom-9 bg-brand' : 'bottom-7.5 bg-stone-200'"
        aria-hidden="true"
      />
      <ol class="relative flex flex-col">
        <li class="flex h-14 items-center gap-4">
          <span class="flex size-8 items-center justify-center rounded-full bg-brand text-white">
            <IconTruck class="size-4.5" />
          </span>
          <span class="text-[15px] font-bold">快遞員在這裡</span>
        </li>
        <li v-if="isCollapsed" class="flex h-24 items-center gap-4">
          <span class="flex h-24 w-8 justify-center" aria-hidden="true">
            <span class="flex h-24 w-2 justify-center bg-white">
              <span class="h-24 border-l-2 border-dashed border-stone-400" />
            </span>
          </span>
          <span class="text-[15px] text-stone-600">還有 {{ aheadCount }} 個地方</span>
        </li>
        <li v-for="stop in visibleStops" :key="stop.key" class="flex h-9 items-center gap-4">
          <span class="flex w-8 justify-center" aria-hidden="true">
            <span class="size-3 rounded-full border-2 border-stone-400 bg-white" />
          </span>
          <span v-if="stop.isLast" class="text-[13px] text-stone-600">送完這個地方就到你</span>
          <span v-else class="sr-only">其他地方</span>
        </li>
        <li class="flex items-center gap-4" :class="isNextUp ? 'h-18' : 'h-15'">
          <span class="flex w-8 justify-center">
            <span
              class="flex items-center justify-center rounded-full"
              :class="isNextUp ? '-mx-1.5 size-11 bg-brand-soft' : ''"
            >
              <span
                class="flex size-8 items-center justify-center rounded-full bg-stone-800 text-white"
              >
                <IconHouse class="size-4.5" />
              </span>
            </span>
          </span>
          <span class="flex flex-col">
            <span class="text-[17px] font-bold">你家</span>
            <span v-if="isNextUp" class="text-[13px] text-stone-600">快遞員的下一站</span>
          </span>
        </li>
      </ol>
    </div>
  </div>
</template>
