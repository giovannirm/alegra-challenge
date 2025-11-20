import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { OrderRepository } from '@core/services/history/order/order.repository';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { OrderResponse } from './order.dto';

@Injectable({ providedIn: 'root' })
export class OrderRepositoryService extends OrderRepository {
    private readonly backEndpoint = environment.historyService;

    constructor(private http: HttpClient) {
        super()
    }

    override getOrders(): Observable<OrderResponse> {
        return this.http.get<OrderResponse>(`${this.backEndpoint}/history/orders`)
    }
}
