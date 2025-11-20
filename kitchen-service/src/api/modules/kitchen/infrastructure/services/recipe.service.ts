import type { IRecipeService } from '../../domain/recipe/recipe.service';
import type { Recipe } from '../../../../consumers/contracts';

const { logger } = require('lunch-day-extension');

export class RecipeService implements IRecipeService {
    private recipes: Recipe[];

    constructor(recipes: Recipe[]) {
        if (!recipes || recipes.length === 0) {
            throw new Error('Recipes array cannot be empty');
        }
        this.recipes = [...recipes];
    }

    getAllRecipes(): Recipe[] {
        logger.debug('GET ALL RECIPES');
        return [...this.recipes];
    }

    getRandomRecipe(): Recipe {
        const randomIndex = Math.floor(Math.random() * this.recipes.length);
        const recipe = this.recipes[randomIndex];
        logger.debug(`Selected random recipe: ${recipe.name}`);
        return { ...recipe };
    }

    getRecipeByName(name: string): Recipe | undefined {
        const recipe = this.recipes.find(r => r.name.toLowerCase() === name.toLowerCase());
        if (recipe) {
            logger.debug(`Found recipe: ${recipe.name}`);
            return { ...recipe };
        }
        logger.warn(`Recipe not found: ${name}`);
        return undefined;
    }
}

