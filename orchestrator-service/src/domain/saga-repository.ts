import { SagaInstance } from './saga-instance';

export interface ISagaRepository {
    save(saga: SagaInstance): Promise<void>;
    findById(sagaId: string): Promise<SagaInstance | null>;
    findByOrderId(orderId: string): Promise<SagaInstance | null>;
    delete(sagaId: string): Promise<void>;
}

