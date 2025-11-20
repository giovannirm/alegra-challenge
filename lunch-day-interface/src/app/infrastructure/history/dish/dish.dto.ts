import { HttpListResponse } from "@shared/contracts/response";

export interface IDishDTO {
    plate_id: string;
    order_id: string;
    recipe: {
        name: string;
        ingredients: {
            name: string;
            qty: number;
        }[]
    }
    status: string;
    created_at: string;
    prepared_at: string | null;
    ready_at: string | null;
}

export type DishResponse = HttpListResponse<IDishDTO>