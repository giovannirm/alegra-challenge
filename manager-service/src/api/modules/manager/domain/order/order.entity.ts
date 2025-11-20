export type OrderEntity = {
    order_id: string
    quantity: number
}

export interface IOrderValue {
    orderId: string
    quantity: number
    createdAt: string
    preparedAt: string | null
    readyAt: string | null
}