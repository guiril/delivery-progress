<script setup lang="ts">
defineProps<{
  previousAheadCount: number;
  currentAheadCount: number;
}>();

const emit = defineEmits<{
  dismiss: [];
}>();
</script>

<template>
  <section class="rounded-[20px] bg-amber-50 px-5 py-4 text-amber-900" role="status">
    <p class="font-bold">配送順序有調整</p>
    <p class="mt-1.5 text-[15px] leading-relaxed">
      你前面的地方從 {{ previousAheadCount }} 個變成 {{ currentAheadCount }} 個。
      快遞員有時會因路線調整順序，頁面會持續顯示最新進度。
    </p>
    <button
      type="button"
      class="mt-3 rounded-full bg-white px-5 py-2 text-[15px] font-bold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
      @click="emit('dismiss')"
    >
      知道了
    </button>
  </section>
</template>
