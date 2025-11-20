import type { Consumer, Producer } from 'kafkajs';
import { MarketRepository } from '../modules/warehouse/infrastructure/repositories/market.repository';
import { InventoryService } from '../modules/warehouse/infrastructure/services/inventory.service';
import { retryOperation } from '../../common/utils/retry';

const { stock } = require('./contracts');
const { getKafkaConsumer, getKafkaProducer } = require('../../common/libs/kafka.client');
const { TOPICS } = require('../../common/app/constants/consumer');
const { logger, NUM } = require('lunch-day-extension');

let inventoryService: InventoryService;
let marketRepository: MarketRepository;

function initializeServices(producer: Producer) {
    if (!inventoryService) {
        inventoryService = new InventoryService(stock);
    }
    if (!marketRepository) {
        marketRepository = new MarketRepository(producer);
    }
}

/**
 * Responde al comando RESERVE_INGREDIENTS del orquestador
 * Verifica y reserva ingredientes, comprando si es necesario
 */
async function handleReserveIngredientsCommand(payload: any, producer: Producer): Promise<void> {
    const { sagaId, orderId, recipes } = payload;
    logger.info(`Reserving ingredients for saga ${sagaId}, order ${orderId}`);
    
    try {
        const purchases: Promise<void>[] = [];
        
        // Procesar cada receta
        for (const recipe of recipes) {
            for (const { name, qty } of recipe.ingredients) {
                const available = inventoryService.getAvailableQuantity(name);

                if (inventoryService.hasStock(name, qty)) {
                    inventoryService.reserveStock(name, qty);
                } else {
                    const needed = qty - available;
                    
                    if (available > 0) {
                        inventoryService.reserveStock(name, available);
                    }

                    logger.debug(`Need to buy ${needed} of ${name}, current stock: ${available}`);
                    purchases.push(buyIngredientWithRetry(name, needed));
                }
            }
        }

        // Esperar todas las compras
        if (purchases.length > 0) {
            await Promise.all(purchases);
        }

        const stockSnapshot = inventoryService.getStock();
        
        // Responder al orquestador con éxito
        await producer.send({
            topic: 'saga.warehouse.reserved',
            messages: [{
                key: sagaId,
                value: JSON.stringify({
                    sagaId,
                    orderId,
                    stockSnapshot,
                    timestamp: new Date().toISOString()
                })
            }]
        });
        
        logger.info(`Ingredients reserved successfully for saga ${sagaId}`);
        
    } catch (error) {
        logger.error(`Failed to reserve ingredients for saga ${sagaId}:`, error);
        
        // Notificar al orquestador sobre el fallo
        await producer.send({
            topic: 'saga.warehouse.failed',
            messages: [{
                key: sagaId,
                value: JSON.stringify({
                    sagaId,
                    orderId,
                    error: error instanceof Error ? error.message : 'Unknown error',
                    timestamp: new Date().toISOString()
                })
            }]
        });
    }
}

/**
 * Maneja el comando de liberación (compensación)
 */
async function handleReleaseIngredientsCommand(payload: any, producer: Producer): Promise<void> {
    const { sagaId, orderId } = payload;
    logger.info(`Releasing ingredients for saga ${sagaId}, order ${orderId}`);
    
    // Aquí podrías implementar lógica de devolución al stock
    // Por ahora solo logueamos
    
    logger.info(`Ingredients released for saga ${sagaId}`);
}

async function buyIngredientWithRetry(ingredient: string, quantity: number): Promise<void> {
    logger.info(`Attempting to buy ${quantity} of ${ingredient}`);
    let totalBought = 0;

    while (totalBought < quantity) {
        const bought = await retryOperation(
            () => marketRepository.buyIngredient(ingredient),
            {
                maxRetries: 5,
                delayMs: 1000,
                exponentialBackoff: true,
                onRetry: (attempt) => logger.warn(`Retry ${attempt} for ${ingredient}`),
            },
            `Buy ${ingredient}`
        );

        if (bought > 0) {
            totalBought += bought;
            inventoryService.addStock(ingredient, bought);
            logger.info(`Bought ${bought} of ${ingredient}, total: ${totalBought}/${quantity}`);
        } else {
            logger.warn(`${ingredient} not available, waiting...`);
            await new Promise((r) => setTimeout(r, 1000));
        }
    }
}

export async function registerIngredientsRequestedConsumer() {
    logger.info(`REGISTER WAREHOUSE CONSUMERS | EXECUTE`);
    const producer: Producer = await getKafkaProducer();
    const consumer: Consumer = await getKafkaConsumer();

    initializeServices(producer);

    // Solo escuchar comandos del orquestador
    await consumer.subscribe({ topic: 'saga.warehouse.reserve', fromBeginning: false });
    await consumer.subscribe({ topic: 'saga.warehouse.release', fromBeginning: false });

    await consumer.run({
        eachMessage: async ({ topic, message }) => {
            try {
                const payload = JSON.parse(message.value!.toString());
                logger.debug(`TOPIC: ${topic} | MESSAGE: ${JSON.stringify(payload, null, NUM.TWO)}`);

                if (topic === 'saga.warehouse.reserve') {
                    await handleReserveIngredientsCommand(payload, producer);
                }

                if (topic === 'saga.warehouse.release') {
                    await handleReleaseIngredientsCommand(payload, producer);
                }

            } catch (err) {
                logger.error('Error in warehouse consumer:', err);
            }
        },
    });
    
    logger.info('Warehouse service ready to receive commands from orchestrator');
}
