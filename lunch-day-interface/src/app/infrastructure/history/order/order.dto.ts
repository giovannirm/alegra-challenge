import { HttpListResponse } from "@shared/contracts/response";

export interface IOrderDTO {
    order_id: string;
    quantity: number;
    status: string;
    created_at: string;
    prepared_at: string | null;
    ready_at: string | null;
}

export type OrderResponse = HttpListResponse<IOrderDTO>