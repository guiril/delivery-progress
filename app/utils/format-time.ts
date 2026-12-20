const padTwoDigits = (value: number) => String(value).padStart(2, '0');

export const formatClockTime = (date: Date) =>
  `${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;
