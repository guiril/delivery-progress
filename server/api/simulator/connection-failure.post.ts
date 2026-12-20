export default defineEventHandler(async (event) => {
  const requestBody = await readBody<{ enabled?: unknown }>(event);

  if (typeof requestBody?.enabled !== 'boolean') {
    throw createError({
      statusCode: 400,
      statusMessage: '"enabled" must be a boolean',
    });
  }

  setConnectionFailure(requestBody.enabled);
  return getSimulatorState();
});
