export default defineEventHandler(() => {
  resetRoute();
  return getSimulatorState();
});
