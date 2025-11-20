import { OrderRepository } from "@core/services/order/order.repository";
import { OrderRepositoryService } from "./order.repository.service";

export const OrderProvider = [
    {
        provide: OrderRepository,
        useClass: OrderRepositoryService,
    },
]
