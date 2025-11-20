import type { Recipe } from "../../../api/consumers/contracts"

export type IPurchaseHistory = {
    ingredient: string
    sold: number
    timestamp: string
}

export type IOrderHistory = {
    order_id: string
    quantity: number
    status: string
    created_at: string
    prepared_at: string | null
    ready_at: string | null
}

export type IPlateHistory = {
    plate_id: string
    order_id: string
    recipe: Recipe
    created_at: string
    prepared_at: string | null
    ready_at: string | null
    status: string
}