import type { DeliveryStatus, TrackingSnapshot } from '#shared/types/tracking';

export type TrackingErrorKind = 'invalid_format' | 'not_found' | 'expired' | 'network';
export type LinkErrorKind = Exclude<TrackingErrorKind, 'network'>;
export type DisplayStatus = DeliveryStatus | 'next_up';

export const resolveDisplayStatus = (snapshot: TrackingSnapshot): DisplayStatus => {
  if (snapshot.status === 'in_transit' && snapshot.aheadCount === 0) return 'next_up';

  return snapshot.status;
};

export const classifyTrackingError = (statusCode: number | undefined): TrackingErrorKind => {
  if (statusCode === 400) return 'invalid_format';
  if (statusCode === 404) return 'not_found';
  if (statusCode === 410) return 'expired';

  return 'network';
};

export const isLinkError = (errorKind: TrackingErrorKind | null): errorKind is LinkErrorKind =>
  errorKind !== null && errorKind !== 'network';

export const isFinalStatus = (status: DeliveryStatus) => status !== 'in_transit';

export const hasOrderMovedBack = (
  previousSnapshot: TrackingSnapshot,
  nextSnapshot: TrackingSnapshot,
) =>
  previousSnapshot.status === 'in_transit' &&
  nextSnapshot.status === 'in_transit' &&
  nextSnapshot.aheadCount > previousSnapshot.aheadCount;
