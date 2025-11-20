const { registerHistory } = require('./history/consumer/history.consumer');

export const allConsumers = [
    registerHistory,
] as Array<() => Promise<void>>;

export async function initializeConsumers() {
    for (const register of allConsumers) {
        await register();
    }
}
