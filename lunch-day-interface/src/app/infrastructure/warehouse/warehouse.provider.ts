import { WarehouseRepository } from "@core/services/history/warehouse/warehouse.repository";
import { WarehouseRepositoryService } from "./warehouse.repository.service";

export const WarehouseProvider = [
    {
        provide: WarehouseRepository,
        useClass: WarehouseRepositoryService,
    },
]
