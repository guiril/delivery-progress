export default defineEventHandler(() => {
  deliverNextStop();
  return getSimulatorState();
});
