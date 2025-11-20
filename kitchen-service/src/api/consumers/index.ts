const { registerKitchenConsumers } = require('./kitchen.consumer');

export async function initializeConsumers() {
    await registerKitchenConsumers();
}
