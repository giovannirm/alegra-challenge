import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { WarehouseRepository } from '@core/services/history/warehouse/warehouse.repository';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { WarehouseResponse } from './warehouse.dto';

@Injectable({ providedIn: 'root' })
export class WarehouseRepositoryService extends WarehouseRepository {
    private readonly backEndpoint = environment.warehouseService;

    constructor(private http: HttpClient) {
        super()
    }

    override getWarehouse(): Observable<WarehouseResponse> {
        return this.http.get<WarehouseResponse>(`${this.backEndpoint}/warehouse/inventory`)
    }
}
