import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DishRepository } from '@core/services/history/dish/dish.repository';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { DishResponse } from './dish.dto';

@Injectable({ providedIn: 'root' })
export class DishRepositoryService extends DishRepository {
    private readonly backEndpoint = environment.historyService;

    constructor(private http: HttpClient) {
        super()
    }

    override getDishes(): Observable<DishResponse> {
        return this.http.get<DishResponse>(`${this.backEndpoint}/history/plates`)
    }
}
