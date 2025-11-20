import type { Consumer, Producer } from 'kafkajs';
import { SagaOrchestrator } from '../../application/saga-orchestrator';
import { TOPICS } from '../../common/app/constants/topics';

const { logger, NUM } = require('lunch-day-extension');

export async function registerSagaConsumers(
    consumer: Consumer,
    orchestrator: SagaOrchestrator
): Promise<void> {
    logger.info('Registering saga consumers...');

    // Suscribirse a eventos relevantes
    await consumer.subscribe({ topic: TOPICS.ORDER_REQUESTED, fromBeginning: false });
    await consumer.subscribe({ topic: TOPICS.SAGA_KITCHEN_PREPARED, fromBeginning: false });
    await consumer.subscribe({ topic: TOPICS.SAGA_KITCHEN_FAILED, fromBeginning: false });
    await consumer.subscribe({ topic: TOPICS.SAGA_WAREHOUSE_RESERVED, fromBeginning: false });
    await consumer.subscribe({ topic: TOPICS.SAGA_WAREHOUSE_FAILED, fromBeginning: false });

    await consumer.run({
        eachMessage: async ({ topic, message }) => {
            try {
                const payload = JSON.parse(message.value!.toString());
                logger.debug(`Received message on topic: ${topic}`, { payload });

                switch (topic) {
                    case TOPICS.ORDER_REQUESTED:
                        await handleOrderRequested(orchestrator, payload);
                        break;
                    
                    case TOPICS.SAGA_KITCHEN_PREPARED:
                        await handleKitchenPrepared(orchestrator, payload);
                        break;
                    
                    case TOPICS.SAGA_KITCHEN_FAILED:
                        await handleKitchenFailed(orchestrator, payload);
                        break;
                    
                    case TOPICS.SAGA_WAREHOUSE_RESERVED:
                        await handleWarehouseReserved(orchestrator, payload);
                        break;
                    
                    case TOPICS.SAGA_WAREHOUSE_FAILED:
                        await handleWarehouseFailed(orchestrator, payload);
                        break;
                    
                    default:
                        logger.warn(`Unknown topic: ${topic}`);
                }
            } catch (error) {
                logger.error(`Error processing message from ${topic}:`, error);
            }
        },
    });

    logger.info('Saga consumers registered successfully');
}

async function handleOrderRequested(orchestrator: SagaOrchestrator, payload: any): Promise<void> {
    const { orderId, quantity } = payload;
    logger.info(`Order requested: ${orderId} (quantity: ${quantity})`);
    
    await orchestrator.startSaga(orderId, quantity);
}

async function handleKitchenPrepared(orchestrator: SagaOrchestrator, payload: any): Promise<void> {
    const { sagaId, recipes, plates } = payload;
    logger.info(`Kitchen prepared for saga: ${sagaId}`);
    
    await orchestrator.handleRecipesPrepared(sagaId, recipes, plates);
}

async function handleKitchenFailed(orchestrator: SagaOrchestrator, payload: any): Promise<void> {
    const { sagaId, error } = payload;
    logger.error(`Kitchen failed for saga: ${sagaId}`);
    
    await orchestrator.handleFailure(sagaId, 'KITCHEN', error);
}

async function handleWarehouseReserved(orchestrator: SagaOrchestrator, payload: any): Promise<void> {
    const { sagaId, stockSnapshot } = payload;
    logger.info(`Warehouse reserved for saga: ${sagaId}`);
    
    await orchestrator.handleIngredientsReserved(sagaId, stockSnapshot);
}

async function handleWarehouseFailed(orchestrator: SagaOrchestrator, payload: any): Promise<void> {
    const { sagaId, error } = payload;
    logger.error(`Warehouse failed for saga: ${sagaId}`);
    
    await orchestrator.handleFailure(sagaId, 'WAREHOUSE', error);
}

