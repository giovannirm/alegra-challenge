import type { IInventoryService } from '../../domain/inventory/inventory.service';

const { logger } = require('lunch-day-extension');

export class InventoryService implements IInventoryService {
    private stock: Record<string, number>;

    constructor(initialStock: Record<string, number>) {
        this.stock = { ...initialStock };
    }

    getStock(): Record<string, number> {
        return { ...this.stock };
    }

    hasStock(ingredient: string, quantity: number): boolean {
        const available = this.stock[ingredient] || 0;
        return available >= quantity;
    }

    reserveStock(ingredient: string, quantity: number): void {
        const available = this.stock[ingredient] || 0;
        
        if (available < quantity) {
            throw new Error(`Insufficient stock for ${ingredient}. Available: ${available}, Requested: ${quantity}`);
        }

        this.stock[ingredient] = available - quantity;
        logger.info(`Reserved ${quantity} of ${ingredient}, remaining stock: ${this.stock[ingredient]}`);
    }

    addStock(ingredient: string, quantity: number): void {
        this.stock[ingredient] = (this.stock[ingredient] || 0) + quantity;
        logger.info(`Added ${quantity} of ${ingredient}, new stock: ${this.stock[ingredient]}`);
    }

    getAvailableQuantity(ingredient: string): number {
        return this.stock[ingredient] || 0;
    }
}

