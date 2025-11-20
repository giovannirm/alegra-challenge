export interface IInventoryService {
    getStock(): Record<string, number>;
    hasStock(ingredient: string, quantity: number): boolean;
    reserveStock(ingredient: string, quantity: number): void;
    addStock(ingredient: string, quantity: number): void;
    getAvailableQuantity(ingredient: string): number;
}

