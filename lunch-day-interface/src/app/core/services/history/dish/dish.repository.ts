import { DishResponse } from '@infrastructure/history/dish/dish.dto';
import { Observable } from 'rxjs';

export abstract class DishRepository {
    abstract getDishes(): Observable<DishResponse>
}
