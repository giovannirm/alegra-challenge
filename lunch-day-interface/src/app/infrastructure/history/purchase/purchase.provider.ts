import { PurchaseRepository } from "@core/services/history/purchase/purchase.repository";
import { PurchaseRepositoryService } from "./purchase.repository.service";

export const HistoryPurchaseProvider = [
    {
        provide: PurchaseRepository,
        useClass: PurchaseRepositoryService,
    },
]
