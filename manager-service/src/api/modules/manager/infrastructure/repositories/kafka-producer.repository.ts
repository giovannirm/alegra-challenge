import type { Producer } from 'kafkajs';
import type { IKafkaProducerRepository } from '../../domain/producer/kafka-producer.repository';

const { logger, NUM } = require('lunch-day-extension');
const { TOPICS } = require('../../../../../common/app/constants/consumer');

export class KafkaProducerRepository implements IKafkaProducerRepository {
    constructor(private producer: Producer) {}

    async publishOrderRequested(orderId: string, orderData: any): Promise<void> {
        try {
            logger.debug(`Publishing order to orchestrator with key: ${orderId}`);
            
            // Solo publicar al topic que escucha el orquestador
            await this.producer.send({
                topic: TOPICS.ORDER_REQUESTED,
                messages: [
                    {
                        key: orderId,
                        value: JSON.stringify({
                            orderId: orderData.orderId,
                            quantity: orderData.quantity,
                            timestamp: new Date().toISOString()
                        }),
                    },
                ],
            });

            logger.debug('Order published to orchestrator successfully');
        } catch (error) {
            logger.error('Error publishing order to orchestrator:', error);
            throw error;
        }
    }

    async publishOrderUpdated(orderId: string, orderData: any): Promise<void> {
        // Ya no es necesario, el orquestador maneja las actualizaciones
        // Se mantiene por compatibilidad con la interfaz
        logger.debug('publishOrderUpdated is deprecated with orchestrator pattern');
    }
}

