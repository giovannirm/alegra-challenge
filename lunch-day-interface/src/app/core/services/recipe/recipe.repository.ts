import { RecipeResponse } from '@infrastructure/recipe/recipe.dto'
import { Observable } from 'rxjs'

export abstract class RecipeRepository {
    abstract getRecipes(): Observable<RecipeResponse>
}
