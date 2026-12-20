export default defineEventHandler(() => {
  endDeliveryDay();
  return getSimulatorState();
});
