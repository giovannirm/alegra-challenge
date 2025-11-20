import { HttpListResponse } from "@shared/contracts/response";

type Ingredient = { name: string; qty: number }

export interface IRecipeDTO {
    name: string;
    ingredients: Ingredient[];
}

export type RecipeResponse = HttpListResponse<IRecipeDTO>