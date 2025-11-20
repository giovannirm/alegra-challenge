import { IRecipe } from "./recipe.entity"

export interface IRecipeAggregate {
    readonly recipe: IRecipe
}

export class RecipeAggregate implements IRecipeAggregate {
    public readonly recipe: IRecipe

    constructor(recipe: IRecipe) {
        this.recipe = recipe
    }
}