import { DEMO_TRACKING_CODES } from '#shared/utils/demo-tracking-codes';

interface RouteSeed {
  deliveredBeforeRecipient: number;
  pendingBeforeRecipient: number;
  pendingAfterRecipient: number;
}

export const ROUTE_SEED: RouteSeed = {
  deliveredBeforeRecipient: 4,
  pendingBeforeRecipient: 8,
  pendingAfterRecipient: 3,
};

export const EXPIRED_TRACKING_CODES: readonly string[] = [DEMO_TRACKING_CODES.expired];
