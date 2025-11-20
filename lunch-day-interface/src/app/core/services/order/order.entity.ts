import { IOrderDTO } from '@infrastructure/order/order.dto'
import { v4 as uuidv4 } from 'uuid'

export interface IOrder {
    order_id: string
    quantity: number
}

export class OrderEntity implements IOrder {
    order_id: string
    quantity: number

    constructor() {
        this.order_id = uuidv4()
        this.quantity = 0
    }

    public setEntityFromDTO(order: IOrderDTO): void {
        this.order_id = order.order_id
        this.quantity = order.quantity
    }
}