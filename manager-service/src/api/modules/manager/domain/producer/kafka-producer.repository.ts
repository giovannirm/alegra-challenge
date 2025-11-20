export interface IKafkaProducerRepository {
    publishOrderRequested(orderId: string, orderData: any): Promise<void>;
    publishOrderUpdated(orderId: string, orderData: any): Promise<void>;
}

