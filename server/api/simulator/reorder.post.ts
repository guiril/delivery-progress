export default defineEventHandler(() => {
  insertStopBeforeRecipient();
  return getSimulatorState();
});
