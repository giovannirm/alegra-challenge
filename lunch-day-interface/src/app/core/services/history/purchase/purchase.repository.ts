import { PurchaseResponse } from '@infrastructure/history/purchase/purchase.dto';
import { Observable } from 'rxjs';

export abstract class PurchaseRepository {
    abstract getPurchases(): Observable<PurchaseResponse>
}
