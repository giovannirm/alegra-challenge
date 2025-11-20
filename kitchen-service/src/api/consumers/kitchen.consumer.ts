import type { Consumer, Producer } from 'kafkajs';
import { RecipeService } from '../modules/kitchen/infrastructure/services/recipe.service';

const { v4: uuidv4 } = require('uuid');
const { STATUS_PLATE } = require('../../common/app/enums/status');
const { recipes } = require('../../common/recipes');
const { getKafkaConsumer, getKafkaProducer } = require('../../common/libs/kafka.client');
const { logger, NUM } = require('lunch-day-extension');
const { TOPICS } = require('../../common/app/constants/consumer');

// Recipe Service Instance
let recipeService: RecipeService;

function initializeRecipeService() {
    if (!recipeService) {
        recipeService = new RecipeService(recipes);
    }
}

/**
 * Responde al comando PREPARE_RECIPES del orquestador
 * Genera recetas y platos, luego responde al orquestador
 */
async function handlePrepareRecipesCommand(payload: any, producer: Producer): Promise<void> {
    const { sagaId, orderId, quantity } = payload;
    logger.info(`Preparing recipes for saga ${sagaId}, order ${orderId}, quantity: ${quantity}`);
    
    try {
        const generatedRecipes: any[] = [];
        const generatedPlates: any[] = [];
        
        // Generar recetas y platos
        for (let i = 0; i < quantity; i++) {
            const recipe = recipeService.getRandomRecipe();
            const plateId = uuidv4();
            
            generatedRecipes.push(recipe);
            
            const plateData = {
                plateId,
                recipe,
                status: STATUS_PLATE.REQUESTED,
                createdAt: new Date().toISOString(),
                preparedAt: null,
                readyAt: null
            };
            
            generatedPlates.push(plateData);
            
            // Publicar para history
            await producer.send({
                topic: TOPICS.PLATE_UPDATED,
                messages: [{
                    key: plateId,
                    value: JSON.stringify({
                        ...plateData,
                        order: { orderId, quantity }
                    })
                }]
            });
            
            logger.debug(`Generated plate ${plateId} with recipe: ${recipe.name}`);
        }
        
        // Responder al orquestador con éxito
        await producer.send({
            topic: 'saga.kitchen.prepared',
            messages: [{
                key: sagaId,
                value: JSON.stringify({
                    sagaId,
                    orderId,
                    recipes: generatedRecipes,
                    plates: generatedPlates,
                    timestamp: new Date().toISOString()
                })
            }]
        });
        
        logger.info(`Recipes prepared successfully for saga ${sagaId}`);
        
    } catch (error) {
        logger.error(`Failed to prepare recipes for saga ${sagaId}:`, error);
        
        // Notificar al orquestador sobre el fallo
        await producer.send({
            topic: 'saga.kitchen.failed',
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
 * Maneja el comando de cancelación (compensación)
 */
async function handleCancelCommand(payload: any, producer: Producer): Promise<void> {
    const { sagaId, orderId } = payload;
    logger.info(`Cancelling preparation for saga ${sagaId}, order ${orderId}`);
    
    // Aquí podrías implementar lógica de limpieza si fuera necesario
    // Por ahora solo logueamos
    
    logger.info(`Preparation cancelled for saga ${sagaId}`);
}

export async function registerKitchenConsumers() {
    const producer: Producer = await getKafkaProducer();
    const consumer: Consumer = await getKafkaConsumer();

    initializeRecipeService();

    // Solo escuchar comandos del orquestador
    await consumer.subscribe({ topic: 'saga.kitchen.prepare', fromBeginning: false });
    await consumer.subscribe({ topic: 'saga.kitchen.cancel', fromBeginning: false });

    await consumer.run({
        eachMessage: async ({ topic, message }) => {
            try {
                const payload = JSON.parse(message.value!.toString());
                logger.debug(`TOPIC: ${topic} | MESSAGE: ${JSON.stringify(payload, null, NUM.TWO)}`);

                if (topic === 'saga.kitchen.prepare') {
                    await handlePrepareRecipesCommand(payload, producer);
                }

                if (topic === 'saga.kitchen.cancel') {
                    await handleCancelCommand(payload, producer);
                }

            } catch (err) {
                logger.error('Error in kitchen consumer:', err);
            }
        },
    });
    
    logger.info('Kitchen service ready to receive commands from orchestrator');
}
