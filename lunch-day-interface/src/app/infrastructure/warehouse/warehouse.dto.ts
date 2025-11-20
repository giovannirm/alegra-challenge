import { HttpObjectResponse } from "@shared/contracts/response";

export type IWarehouseDTO = Record<string, number>

export type WarehouseResponse = HttpObjectResponse<IWarehouseDTO>