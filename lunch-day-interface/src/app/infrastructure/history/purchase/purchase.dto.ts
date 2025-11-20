import { HttpListResponse } from "@shared/contracts/response";

export interface IPurchaseDTO {
    ingredient: string;
    sold: number;
    timestamp: string;
}

export type PurchaseResponse = HttpListResponse<IPurchaseDTO>