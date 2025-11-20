import { RecipeRepository } from "@core/services/recipe/recipe.repository";
import { RecipeRepositoryService } from "./recipe.repository.service";

export const RecipeProvider = [
    {
        provide: RecipeRepository,
        useClass: RecipeRepositoryService,
    },
]
