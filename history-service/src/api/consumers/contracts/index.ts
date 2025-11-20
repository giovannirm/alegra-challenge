export interface IOrderUpdated {
    orderId: string
    quantity: number
    createdAt: string
    preparedAt: string | null
    readyAt: string | null
    status: string
}

export type IPlateUpdated = {
    plateId: string
    order: IOrderUpdated
    recipe: Recipe
    createdAt: string
    preparedAt: string | null
    readyAt: string | null
    status: string
}

type Ingredient = {
    name: string
    qty: number
}

export type Recipe = {
    name: string
    ingredients: Ingredient[]
}

export interface IIngredientsRequested {
    plate: IPlateUpdated
    order: IOrderUpdated
    requested_at: string
    purchased_at: string | null
}

export type IIngredientsAvailable = IIngredientsRequested & {
    stockSnapshot: Record<string, number>
}

export type IIngredientsPurchased = {
    ingredient: string
    sold: number
    timestamp: string
}