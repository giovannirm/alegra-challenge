import { OrderResponse } from '@infrastructure/history/order/order.dto';
import { Observable } from 'rxjs';

export abstract class OrderRepository {
    abstract getOrders(): Observable<OrderResponse>
}
