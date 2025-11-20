import { OrderRepository } from "@core/services/history/order/order.repository";
import { OrderRepositoryService } from "./order.repository.service";

export const HistoryOrderProvider = [
    {
        provide: OrderRepository,
        useClass: OrderRepositoryService,
    },
]
