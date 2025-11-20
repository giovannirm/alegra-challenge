import type { Recipe } from '../../../consumers/contracts';
import type { IRecipeService } from '../domain/recipe/recipe.service';

const { logger } = require('lunch-day-extension');

export class KitchenUseCase {
    constructor(private recipeService: IRecipeService) {}

    getRecipes(): Recipe[] {
        logger.debug('GET RECIPES | EXECUTE');
        return this.recipeService.getAllRecipes();
    }

    getRandomRecipe(): Recipe {
        logger.debug('GET RANDOM RECIPE | EXECUTE');
        return this.recipeService.getRandomRecipe();
    }
}