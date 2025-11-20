import { SagaInstance } from '../../domain/saga-instance';
import { ISagaRepository } from '../../domain/saga-repository';

const { logger } = require('lunch-day-extension');

export class InMemorySagaRepository implements ISagaRepository {
    private sagas: Map<string, SagaInstance> = new Map();
    private orderToSagaMap: Map<string, string> = new Map();

    async save(saga: SagaInstance): Promise<void> {
        this.sagas.set(saga.sagaId, saga);
        this.orderToSagaMap.set(saga.orderId, saga.sagaId);
        logger.debug(`Saga saved: ${saga.sagaId} | State: ${saga.state}`);
    }

    async findById(sagaId: string): Promise<SagaInstance | null> {
        return this.sagas.get(sagaId) || null;
    }

    async findByOrderId(orderId: string): Promise<SagaInstance | null> {
        const sagaId = this.orderToSagaMap.get(orderId);
        if (!sagaId) return null;
        return this.sagas.get(sagaId) || null;
    }

    async delete(sagaId: string): Promise<void> {
        const saga = this.sagas.get(sagaId);
        if (saga) {
            this.orderToSagaMap.delete(saga.orderId);
            this.sagas.delete(sagaId);
            logger.debug(`Saga deleted: ${sagaId}`);
        }
    }

    // Métodos auxiliares para debugging
    getAll(): SagaInstance[] {
        return Array.from(this.sagas.values());
    }

    count(): number {
        return this.sagas.size;
    }
}

