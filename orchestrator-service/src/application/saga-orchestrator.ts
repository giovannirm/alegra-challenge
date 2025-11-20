import type { Producer } from 'kafkajs';
import { SagaInstance } from '../domain/saga-instance';
import { ISagaRepository } from '../domain/saga-repository';
import { SagaState } from '../common/app/enums/saga-state';
import { TOPICS } from '../common/app/constants/topics';

const { logger, NUM } = require('lunch-day-extension');
const { v4: uuidv4 } = require('uuid');

export class SagaOrchestrator {
    constructor(
        private sagaRepository: ISagaRepository,
        private producer: Producer
    ) {}

    /**
     * Inicia una nueva saga cuando llega una orden
     */
    async startSaga(orderId: string, quantity: number): Promise<SagaInstance> {
        logger.info(`Starting saga for order ${orderId} with quantity ${quantity}`);
        
        const sagaId = uuidv4();
        const saga = new SagaInstance(sagaId, orderId, quantity);
        
        await this.sagaRepository.save(saga);
        
        // Transición: ORDER_RECEIVED → KITCHEN_PROCESSING
        saga.transitionTo(SagaState.KITCHEN_PROCESSING);
        await this.sagaRepository.save(saga);
        
        // Publicar evento de inicio
        await this.publishOrderStarted(saga);
        
        // Enviar comando a Kitchen para generar recetas
        await this.sendPrepareRecipesCommand(saga);
        
        return saga;
    }

    /**
     * Maneja la respuesta de Kitchen cuando las recetas están listas
     */
    async handleRecipesPrepared(sagaId: string, recipes: any[], plates: any[]): Promise<void> {
        logger.info(`Recipes prepared for saga ${sagaId}`);
        
        const saga = await this.sagaRepository.findById(sagaId);
        if (!saga) {
            logger.error(`Saga ${sagaId} not found`);
            return;
        }

        // Guardar recetas y platos
        recipes.forEach(recipe => saga.addRecipe(recipe));
        plates.forEach(plate => saga.addPlate(plate));
        
        // Transición: KITCHEN_PROCESSING → KITCHEN_COMPLETED → WAREHOUSE_PROCESSING
        saga.transitionTo(SagaState.KITCHEN_COMPLETED);
        await this.sagaRepository.save(saga);
        
        saga.transitionTo(SagaState.WAREHOUSE_PROCESSING);
        await this.sagaRepository.save(saga);
        
        // Enviar comando a Warehouse para reservar ingredientes
        await this.sendReserveIngredientsCommand(saga, recipes);
    }

    /**
     * Maneja la respuesta de Warehouse cuando los ingredientes están reservados
     */
    async handleIngredientsReserved(sagaId: string, stockSnapshot: Record<string, number>): Promise<void> {
        logger.info(`Ingredients reserved for saga ${sagaId}`);
        
        const saga = await this.sagaRepository.findById(sagaId);
        if (!saga) {
            logger.error(`Saga ${sagaId} not found`);
            return;
        }

        saga.setStockSnapshot(stockSnapshot);
        saga.ingredientsReserved = true;
        
        // Transición: WAREHOUSE_PROCESSING → WAREHOUSE_COMPLETED → ORDER_COMPLETED
        saga.transitionTo(SagaState.WAREHOUSE_COMPLETED);
        await this.sagaRepository.save(saga);
        
        saga.transitionTo(SagaState.ORDER_COMPLETED);
        await this.sagaRepository.save(saga);
        
        // Publicar evento de orden completada
        await this.publishOrderCompleted(saga);
        
        // Limpiar saga después de un tiempo
        setTimeout(() => this.cleanupSaga(sagaId), 60000);
    }

    /**
     * Maneja fallos en cualquier paso
     */
    async handleFailure(sagaId: string, step: string, error: string): Promise<void> {
        logger.error(`Saga ${sagaId} failed at ${step}: ${error}`);
        
        const saga = await this.sagaRepository.findById(sagaId);
        if (!saga) {
            logger.error(`Saga ${sagaId} not found`);
            return;
        }

        saga.setError(`${step}: ${error}`);
        
        // Iniciar compensación si es necesario
        if (saga.canCompensate()) {
            await this.compensate(saga);
        }
        
        await this.sagaRepository.save(saga);
        await this.publishOrderFailed(saga);
    }

    /**
     * Ejecuta las compensaciones necesarias
     */
    private async compensate(saga: SagaInstance): Promise<void> {
        logger.info(`Starting compensation for saga ${saga.sagaId}`);
        saga.transitionTo(SagaState.COMPENSATING);
        
        // Si se reservaron ingredientes, liberarlos
        if (saga.ingredientsReserved) {
            await this.producer.send({
                topic: TOPICS.SAGA_WAREHOUSE_RELEASE,
                messages: [{
                    key: saga.orderId,
                    value: JSON.stringify({
                        sagaId: saga.sagaId,
                        orderId: saga.orderId,
                        timestamp: new Date().toISOString()
                    })
                }]
            });
        }
        
        // Si se generaron recetas, cancelar
        if (saga.recipesGenerated > 0) {
            await this.producer.send({
                topic: TOPICS.SAGA_KITCHEN_CANCEL,
                messages: [{
                    key: saga.orderId,
                    value: JSON.stringify({
                        sagaId: saga.sagaId,
                        orderId: saga.orderId,
                        timestamp: new Date().toISOString()
                    })
                }]
            });
        }
        
        saga.transitionTo(SagaState.COMPENSATED);
        logger.info(`Compensation completed for saga ${saga.sagaId}`);
    }

    // ==================== COMANDOS ====================

    private async sendPrepareRecipesCommand(saga: SagaInstance): Promise<void> {
        logger.debug(`Sending PREPARE_RECIPES command for saga ${saga.sagaId}`);
        
        await this.producer.send({
            topic: TOPICS.SAGA_KITCHEN_PREPARE,
            messages: [{
                key: saga.orderId,
                value: JSON.stringify({
                    sagaId: saga.sagaId,
                    orderId: saga.orderId,
                    quantity: saga.quantity,
                    timestamp: new Date().toISOString()
                })
            }]
        });
    }

    private async sendReserveIngredientsCommand(saga: SagaInstance, recipes: any[]): Promise<void> {
        logger.debug(`Sending RESERVE_INGREDIENTS command for saga ${saga.sagaId}`);
        
        await this.producer.send({
            topic: TOPICS.SAGA_WAREHOUSE_RESERVE,
            messages: [{
                key: saga.orderId,
                value: JSON.stringify({
                    sagaId: saga.sagaId,
                    orderId: saga.orderId,
                    recipes: recipes,
                    timestamp: new Date().toISOString()
                })
            }]
        });
    }

    // ==================== EVENTOS ====================

    private async publishOrderStarted(saga: SagaInstance): Promise<void> {
        await this.producer.send({
            topic: TOPICS.ORDER_UPDATED,
            messages: [{
                key: saga.orderId,
                value: JSON.stringify({
                    orderId: saga.orderId,
                    quantity: saga.quantity,
                    status: 'STARTED',
                    createdAt: saga.createdAt,
                    preparedAt: null,
                    readyAt: null
                })
            }]
        });
    }

    private async publishOrderCompleted(saga: SagaInstance): Promise<void> {
        await this.producer.send({
            topic: TOPICS.SAGA_ORDER_COMPLETED,
            messages: [{
                key: saga.orderId,
                value: JSON.stringify({
                    sagaId: saga.sagaId,
                    orderId: saga.orderId,
                    quantity: saga.quantity,
                    recipes: saga.recipes,
                    plates: saga.plates,
                    stockSnapshot: saga.stockSnapshot,
                    completedAt: saga.completedAt
                })
            }]
        });
        
        await this.producer.send({
            topic: TOPICS.ORDER_UPDATED,
            messages: [{
                key: saga.orderId,
                value: JSON.stringify({
                    orderId: saga.orderId,
                    quantity: saga.quantity,
                    status: 'COMPLETED',
                    createdAt: saga.createdAt,
                    preparedAt: saga.updatedAt,
                    readyAt: saga.completedAt
                })
            }]
        });
        
        logger.info(`Saga ${saga.sagaId} completed successfully`);
    }

    private async publishOrderFailed(saga: SagaInstance): Promise<void> {
        await this.producer.send({
            topic: TOPICS.SAGA_ORDER_FAILED,
            messages: [{
                key: saga.orderId,
                value: JSON.stringify({
                    sagaId: saga.sagaId,
                    orderId: saga.orderId,
                    error: saga.error,
                    failedAt: saga.failedAt
                })
            }]
        });
        
        await this.producer.send({
            topic: TOPICS.ORDER_UPDATED,
            messages: [{
                key: saga.orderId,
                value: JSON.stringify({
                    orderId: saga.orderId,
                    quantity: saga.quantity,
                    status: 'FAILED',
                    error: saga.error,
                    createdAt: saga.createdAt,
                    preparedAt: null,
                    readyAt: null
                })
            }]
        });
        
        logger.error(`Saga ${saga.sagaId} failed: ${saga.error}`);
    }

    private async cleanupSaga(sagaId: string): Promise<void> {
        logger.debug(`Cleaning up saga ${sagaId}`);
        await this.sagaRepository.delete(sagaId);
    }
}

