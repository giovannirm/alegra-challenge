import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { RecipeRepository } from '@core/services/recipe/recipe.repository';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { RecipeResponse } from './recipe.dto';

@Injectable({ providedIn: 'root' })
export class RecipeRepositoryService extends RecipeRepository {
    private readonly kitcheEndpoint = environment.kitchenService;

    constructor(private http: HttpClient) {
        super()
    }

    override getRecipes(): Observable<RecipeResponse> {
        return this.http.get<RecipeResponse>(`${this.kitcheEndpoint}/kitchen/recipes`)
    }
}
