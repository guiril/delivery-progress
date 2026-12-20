const TRACKING_CODE_PATTERN = /^[A-Za-z0-9_-]{22}$/;

export const isValidTrackingCode = (value: string) => TRACKING_CODE_PATTERN.test(value);
