import type { Recipe } from '../../../../consumers/contracts';

export interface IRecipeService {
    getAllRecipes(): Recipe[];
    getRandomRecipe(): Recipe;
    getRecipeByName(name: string): Recipe | undefined;
}

