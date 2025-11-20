export interface IMarketRepository {
    buyIngredient(ingredient: string): Promise<number>;
}

