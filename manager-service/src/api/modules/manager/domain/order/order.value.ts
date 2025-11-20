import type { IOrderValue, OrderEntity } from './order.entity'

export class OrderValue implements IOrderValue {
    orderId: string
    quantity: number
    createdAt: string
    preparedAt: string | null
    readyAt: string | null

    constructor(manager: OrderEntity) {
        this.orderId = manager.order_id
        this.quantity = manager.quantity
        this.createdAt = new Date().toISOString()
        this.preparedAt = null
        this.readyAt = null
    }
}