import { IPurchaseDTO } from "@infrastructure/history/purchase/purchase.dto";

export interface IPurchase {
    ingredient: string;
    sold: number;
    timestamp: string;
}

export class PurchaseEntity implements IPurchase {
    ingredient: string;
    sold: number;
    timestamp: string;

    constructor() {
        this.ingredient = ''
        this.sold = 0
        this.timestamp = new Date().toISOString()
    }

    public setEntityFromDTO(purchase: IPurchaseDTO): void {
        this.ingredient = purchase.ingredient
        this.sold = purchase.sold
        this.timestamp = purchase.timestamp
    }
}