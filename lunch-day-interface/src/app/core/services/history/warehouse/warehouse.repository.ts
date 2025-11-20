import { WarehouseResponse } from '@infrastructure/warehouse/warehouse.dto';
import { Observable } from 'rxjs';

export abstract class WarehouseRepository {
    abstract getWarehouse(): Observable<WarehouseResponse>
}
