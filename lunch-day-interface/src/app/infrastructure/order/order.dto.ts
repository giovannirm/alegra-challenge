import { HttpObjectResponse } from "@shared/contracts/response"

export interface IOrderDTO {
    order_id: string
    quantity: number
    timestamp: string
}

export type OrderResponse = HttpObjectResponse<never>