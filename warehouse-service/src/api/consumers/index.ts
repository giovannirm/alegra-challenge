const { registerIngredientsRequestedConsumer } = require('./ingredient-requested.consumer');
const { logger } = require('lunch-day-extension');

export const allConsumers = [
    registerIngredientsRequestedConsumer,
] as Array<() => Promise<void>>;

export async function initializeConsumers() {
    logger.info(`INITIALIZE CONSUMER | EXECUTE`);
    for (const register of allConsumers) {
        await register();
    }
}
