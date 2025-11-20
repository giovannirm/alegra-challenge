import { IOrder } from "./order.entity"

export interface IOrderAggregate {
    readonly order: IOrder
}

export class OrderAggregate implements IOrderAggregate {
    public readonly order: IOrder

    constructor(order: IOrder) {
        this.order = order
    }
}