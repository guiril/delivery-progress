export default defineEventHandler(() => {
  skipRecipientToday();
  return getSimulatorState();
});
