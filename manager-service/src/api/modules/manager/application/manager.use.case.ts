import type { OrderEntity } from '../domain/order/order.entity';
import type { IKafkaProducerRepository } from '../domain/producer/kafka-producer.repository';

const { logger, NUM } = require('lunch-day-extension');
const { OrderValue } = require('../domain/order/order.value');

export class ManagerUseCase {
    constructor(private kafkaProducerRepository: IKafkaProducerRepository) {}

    async publishOrder(order: OrderEntity): Promise<void> {
        logger.info(`PUBLISH ORDER`);
        
        const orderValue = new OrderValue(order);
        const { orderId } = orderValue;

        // Simplemente publicar la orden al topic que escucha el orquestador
        // El orquestador se encargará de coordinar todo el flujo
        await this.kafkaProducerRepository.publishOrderRequested(orderId, orderValue);
        
        logger.debug(`Order published to orchestrator: ${JSON.stringify(orderValue, null, NUM.TWO)}`);
        logger.info("Order sent to Orchestrator successfully");
    }
}