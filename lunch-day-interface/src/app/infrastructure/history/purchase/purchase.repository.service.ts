import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PurchaseRepository } from '@core/services/history/purchase/purchase.repository';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { PurchaseResponse } from './purchase.dto';

@Injectable({ providedIn: 'root' })
export class PurchaseRepositoryService extends PurchaseRepository {
    private readonly backEndpoint = environment.historyService;

    constructor(private http: HttpClient) {
        super()
    }

    override getPurchases(): Observable<PurchaseResponse> {
        return this.http.get<PurchaseResponse>(`${this.backEndpoint}/history/purchases`)
    }
}
