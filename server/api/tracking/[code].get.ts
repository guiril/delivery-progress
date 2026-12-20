import { isValidTrackingCode } from '#shared/utils/tracking-code';

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store');

  if (isConnectionFailureSimulated()) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Service Unavailable',
    });
  }

  const trackingCode = getRouterParam(event, 'code') ?? '';

  if (!isValidTrackingCode(trackingCode)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid tracking code',
    });
  }

  const lookup = findTrackingSnapshot(trackingCode);

  if (!lookup.found) {
    throw createError(
      lookup.reason === 'expired'
        ? {
            statusCode: 410,
            statusMessage: 'Tracking link expired',
          }
        : {
            statusCode: 404,
            statusMessage: 'Tracking code not found',
          },
    );
  }

  return lookup.snapshot;
});
