import { IPurchase } from "./purchase.entity"

export interface IPurchaseAggregate {
    readonly purchase: IPurchase
}

export class PurchaseAggregate implements IPurchaseAggregate {
    public readonly purchase: IPurchase

    constructor(purchase: IPurchase) {
        this.purchase = purchase
    }
}