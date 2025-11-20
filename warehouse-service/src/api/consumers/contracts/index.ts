export type IOrderUpdated = {
    orderId: string,
    quantity: number,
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

export const stock: Record<string, number> = {
    Tomato: 5,
    Lemon: 5,
    Potato: 5,
    Rice: 5,
    Ketchup: 5,
    Lettuce: 5,
    Onion: 5,
    Cheese: 5,
    Meat: 5,
    Chicken: 5,
};

export type IIngredientsRequested = {
    plate: IPlateUpdated
    order: IOrderUpdated
    requested_at: string
    purchased_at: string | null
}

export type IIngredientsAvailable = IIngredientsRequested & {
    stockSnapshot: typeof stock
}
