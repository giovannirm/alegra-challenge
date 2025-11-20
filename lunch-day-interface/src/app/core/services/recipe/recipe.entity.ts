import { IRecipeDTO } from "@infrastructure/recipe/recipe.dto";


type Ingredient = { name: string; qty: number }

export interface IRecipe {
    name: string;
    ingredients: Ingredient[];
}

export class RecipeEntity implements IRecipe {
    name: string
    ingredients: Ingredient[]

    constructor() {
        this.name = ''
        this.ingredients = []
    }

    public setEntityFromDTO(recipe: IRecipeDTO): void {
        this.name = recipe.name
        this.ingredients = recipe.ingredients
    }
}