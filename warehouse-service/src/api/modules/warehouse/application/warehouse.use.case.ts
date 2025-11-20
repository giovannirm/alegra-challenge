import type { IInventoryService } from '../domain/inventory/inventory.service';

const { logger } = require('lunch-day-extension');

export class WarehouseUseCase {
    constructor(private inventoryService: IInventoryService) {}

    getInventory(): Record<string, number> {
        logger.debug("GET INVENTORY | EXECUTE");
        return this.inventoryService.getStock();
    }
}