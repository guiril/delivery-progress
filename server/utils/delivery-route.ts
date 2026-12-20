import type { SimulatorState, TrackingSnapshot } from '#shared/types/tracking';
import { DEMO_TRACKING_CODES } from '#shared/utils/demo-tracking-codes';
import { EXPIRED_TRACKING_CODES, ROUTE_SEED } from '../data/route-seed';

const TRACKING_CODE_BYTE_LENGTH = 16;

interface RouteStop {
  trackingCode: string;
  delivered: boolean;
  deliveredAt: string | null;
  skippedToday: boolean;
}

// 模擬一位快遞員今天的配送路線，以停靠點為單位（一個地方可能有多件包裹）
interface RouteState {
  stops: RouteStop[];
  dayEnded: boolean;
  // Demo 用：模擬伺服器故障，不是真實路線資料
  connectionFailure: boolean;
}

type TrackingLookup =
  | {
      found: true;
      snapshot: TrackingSnapshot;
    }
  | {
      found: false;
      reason: 'not_found' | 'expired';
    };

// ===== 建立 Demo 路線資料：整段只為 Demo 存在，會用到亂數與目前時間，不是純函式 =====

// 用加密等級亂數產生，避免追蹤碼被猜到或依序嘗試（不用流水號或 Math.random）
const generateTrackingCode = () => {
  const randomValues = crypto.getRandomValues(new Uint8Array(TRACKING_CODE_BYTE_LENGTH));
  const binaryString = String.fromCharCode(...randomValues);

  return btoa(binaryString).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};

const createStop = (delivered: boolean): RouteStop => ({
  trackingCode: generateTrackingCode(),
  delivered,
  deliveredAt: delivered ? new Date().toISOString() : null,
  skippedToday: false,
});

const createStops = (count: number, delivered: boolean): RouteStop[] =>
  Array.from({ length: count }, () => createStop(delivered));

// 依假資料的站數組出今天的路線；真實產品的路線由物流系統提供。
// 收件人的追蹤碼寫死，簡訊頁的連結才會固定有效；其他站的追蹤碼隨機產生。
const createInitialState = (): RouteState => ({
  stops: [
    ...createStops(ROUTE_SEED.deliveredBeforeRecipient, true),
    ...createStops(ROUTE_SEED.pendingBeforeRecipient, false),
    {
      trackingCode: DEMO_TRACKING_CODES.active,
      delivered: false,
      deliveredAt: null,
      skippedToday: false,
    },
    ...createStops(ROUTE_SEED.pendingAfterRecipient, false),
  ],
  dayEnded: false,
  connectionFailure: false,
});

// ===== 規則：純函式，輸入路線、回傳結果，不修改原本的資料 =====

const findRecipientIndex = (state: RouteState) =>
  state.stops.findIndex((stop) => stop.trackingCode === DEMO_TRACKING_CODES.active);

// 用追蹤碼找到那一站並算出目前狀態。會讀整條路線來數前面幾站沒送，
// 但只回傳這位收件人需要的結果，不含其他站的追蹤碼或資料。
const buildTrackingLookup = (state: RouteState, trackingCode: string): TrackingLookup => {
  if (EXPIRED_TRACKING_CODES.includes(trackingCode)) {
    return {
      found: false,
      reason: 'expired',
    };
  }

  const stopIndex = state.stops.findIndex((stop) => stop.trackingCode === trackingCode);
  const targetStop = state.stops[stopIndex];

  if (!targetStop) {
    return {
      found: false,
      reason: 'not_found',
    };
  }

  if (targetStop.delivered) {
    return {
      found: true,
      snapshot: {
        status: 'delivered',
        aheadCount: 0,
        deliveredAt: targetStop.deliveredAt,
      },
    };
  }

  const aheadCount = state.stops.slice(0, stopIndex).filter((stop) => !stop.delivered).length;
  const status = state.dayEnded || targetStop.skippedToday ? 'not_delivered_today' : 'in_transit';

  return {
    found: true,
    snapshot: {
      status,
      aheadCount,
      deliveredAt: null,
    },
  };
};

const toSimulatorState = (state: RouteState): SimulatorState => ({
  stops: state.stops.map((stop, stopIndex) => ({
    position: stopIndex + 1,
    delivered: stop.delivered,
    skippedToday: stop.skippedToday,
    isDemoRecipient: stop.trackingCode === DEMO_TRACKING_CODES.active,
  })),
  dayEnded: state.dayEnded,
  connectionFailure: state.connectionFailure,
});

const markNextStopDelivered = (state: RouteState, deliveredAt: string): RouteState => {
  if (state.dayEnded) return state;

  const nextStopIndex = state.stops.findIndex((stop) => !stop.delivered && !stop.skippedToday);

  if (nextStopIndex === -1) return state;

  return {
    ...state,
    stops: state.stops.map((stop, stopIndex) =>
      stopIndex === nextStopIndex
        ? {
            ...stop,
            delivered: true,
            deliveredAt,
          }
        : stop,
    ),
  };
};

// 把收件人後面最近一個未送的站移到收件人前面；後面沒有站可移時，改用 newStop
const moveStopBeforeRecipient = (state: RouteState, newStop: RouteStop): RouteState => {
  const recipientIndex = findRecipientIndex(state);
  const recipientStop = state.stops[recipientIndex];

  if (state.dayEnded || !recipientStop || recipientStop.delivered || recipientStop.skippedToday) {
    return state;
  }

  const laterStopIndex = state.stops.findIndex(
    (stop, stopIndex) => stopIndex > recipientIndex && !stop.delivered,
  );

  const movedStop = state.stops[laterStopIndex] ?? newStop;
  const remainingStops = state.stops.filter((stop) => stop !== movedStop);

  return {
    ...state,
    stops: [
      ...remainingStops.slice(0, recipientIndex),
      movedStop,
      ...remainingStops.slice(recipientIndex),
    ],
  };
};

const markRecipientSkipped = (state: RouteState): RouteState => {
  const recipientIndex = findRecipientIndex(state);
  const recipientStop = state.stops[recipientIndex];

  if (state.dayEnded || !recipientStop || recipientStop.delivered) return state;

  return {
    ...state,
    stops: state.stops.map((stop, stopIndex) =>
      stopIndex === recipientIndex
        ? {
            ...stop,
            skippedToday: true,
          }
        : stop,
    ),
  };
};

const markDayEnded = (state: RouteState): RouteState => ({
  ...state,
  dayEnded: true,
});

const withConnectionFailure = (state: RouteState, enabled: boolean): RouteState => ({
  ...state,
  connectionFailure: enabled,
});

// ===== 狀態與對外函式：只有這一段會讀寫 routeState =====

// 整個伺服器只有這一份，存在記憶體：重啟或按重設就回到初始路線。
// 部署到 serverless 時多個實例不共用，Demo 才能這樣做，真實產品要放資料庫。
let routeState = createInitialState();

// 讀取：追蹤 API 與模擬 API 用
export const findTrackingSnapshot = (trackingCode: string) =>
  buildTrackingLookup(routeState, trackingCode);

export const isConnectionFailureSimulated = () => routeState.connectionFailure;

// 模擬工具頁專用：回傳整條路線，用來畫出每一站的圓點
export const getSimulatorState = () => toSimulatorState(routeState);

// 修改：模擬 API 用
export const deliverNextStop = () => {
  routeState = markNextStopDelivered(routeState, new Date().toISOString());
};

export const insertStopBeforeRecipient = () => {
  routeState = moveStopBeforeRecipient(routeState, createStop(false));
};

export const skipRecipientToday = () => {
  routeState = markRecipientSkipped(routeState);
};

export const endDeliveryDay = () => {
  routeState = markDayEnded(routeState);
};

export const setConnectionFailure = (enabled: boolean) => {
  routeState = withConnectionFailure(routeState, enabled);
};

export const resetRoute = () => {
  routeState = createInitialState();
};
