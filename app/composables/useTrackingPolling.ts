import type { TrackingSnapshot } from '#shared/types/tracking';
import type { TrackingErrorKind } from '~/utils/tracking-status';
import { isValidTrackingCode } from '#shared/utils/tracking-code';
import {
  classifyTrackingError,
  hasOrderMovedBack,
  isFinalStatus,
  isLinkError,
} from '~/utils/tracking-status';

const POLL_INTERVAL_MS = 5000;

interface OrderChange {
  previousAheadCount: number;
  currentAheadCount: number;
}

const readStatusCode = (error: unknown) =>
  error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number'
    ? error.statusCode
    : undefined;

export const useTrackingPolling = (trackingCode: string) => {
  const snapshot = ref<TrackingSnapshot | null>(null);
  const errorKind = ref<TrackingErrorKind | null>(null);
  const isLoading = ref(true);
  const isFetching = ref(false);
  const lastCheckedAt = ref<Date | null>(null);
  const orderChange = ref<OrderChange | null>(null);

  let pollTimerId: ReturnType<typeof setTimeout> | undefined;
  let isUnmounted = false;

  const shouldKeepPolling = () => {
    if (isUnmounted || isLinkError(errorKind.value)) return false;

    return !snapshot.value || !isFinalStatus(snapshot.value.status);
  };

  const recordOrderChange = (nextSnapshot: TrackingSnapshot) => {
    if (!snapshot.value || !hasOrderMovedBack(snapshot.value, nextSnapshot)) return;

    orderChange.value = {
      previousAheadCount: snapshot.value.aheadCount,
      currentAheadCount: nextSnapshot.aheadCount,
    };
  };

  const fetchSnapshot = async () => {
    isFetching.value = true;

    try {
      const nextSnapshot = await $fetch<TrackingSnapshot>(
        `/api/tracking/${encodeURIComponent(trackingCode)}`,
      );

      recordOrderChange(nextSnapshot);
      snapshot.value = nextSnapshot;
      errorKind.value = null;
      lastCheckedAt.value = new Date();
    } catch (error) {
      errorKind.value = classifyTrackingError(readStatusCode(error));
    } finally {
      isFetching.value = false;
      isLoading.value = false;
    }
  };

  const runPollCycle = async () => {
    clearTimeout(pollTimerId);
    await fetchSnapshot();

    if (shouldKeepPolling()) {
      pollTimerId = setTimeout(runPollCycle, POLL_INTERVAL_MS);
    }
  };

  const retryNow = async () => {
    if (isFetching.value) return;

    await runPollCycle();
  };

  const dismissOrderChange = () => {
    orderChange.value = null;
  };

  onMounted(() => {
    if (!isValidTrackingCode(trackingCode)) {
      errorKind.value = 'invalid_format';
      isLoading.value = false;

      return;
    }

    runPollCycle();
  });

  onBeforeUnmount(() => {
    isUnmounted = true;
    clearTimeout(pollTimerId);
  });

  return {
    snapshot,
    errorKind,
    isLoading,
    isFetching,
    lastCheckedAt,
    orderChange,
    retryNow,
    dismissOrderChange,
  };
};
