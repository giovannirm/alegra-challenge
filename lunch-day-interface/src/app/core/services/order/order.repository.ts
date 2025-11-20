import { OrderResponse } from '@infrastructure/order/order.dto'
import { Observable } from 'rxjs'
import { IOrder } from './order.entity'

export abstract class OrderRepository {
    abstract orderRequest(data: IOrder): Observable<OrderResponse>
}
