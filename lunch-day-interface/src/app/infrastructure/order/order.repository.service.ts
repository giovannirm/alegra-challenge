import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IOrder } from '@core/services/order/order.entity';
import { OrderRepository } from '@core/services/order/order.repository';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { OrderResponse } from './order.dto';

@Injectable({ providedIn: 'root' })
export class OrderRepositoryService extends OrderRepository {
    private readonly backEndpoint = environment.managerService;

    constructor(private http: HttpClient) {
        super()
    }

    override orderRequest(data: IOrder): Observable<OrderResponse> {
        return this.http.post<OrderResponse>(`${this.backEndpoint}/manager/order`, data)
    }
}
