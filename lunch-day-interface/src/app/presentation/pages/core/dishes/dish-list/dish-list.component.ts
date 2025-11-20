import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { DishRepository } from '@core/services/history/dish/dish.repository';
import { Subject, takeUntil } from 'rxjs';
import { TableComponent } from "../../../../organisms/table/table.component";

@Component({
    standalone: true,
    selector: 'app-dish',
    templateUrl: './dish-list.component.html',
    styleUrl: './dish-list.component.sass',
    imports: [TableComponent],
    providers: [DatePipe]
})
export class DishListComponent implements OnInit, OnDestroy {
    headers = ['ID Orden', 'Plato', 'Estado', 'Fecha Creación', 'Fecha Preparación', 'Fecha Completado'];
    data: any[][] = [];

    private destroy$ = new Subject<void>();

    constructor(
        private dishRepository: DishRepository,
        private datePipe: DatePipe,
        private cdr: ChangeDetectorRef,
    ) { }

    ngOnInit() {
        this.initDishes();
    }

    initDishes() {
        this.dishRepository.getDishes()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: ({ data }) => {
                    this.data = data.map(dish => [
                        dish.order_id,
                        dish.recipe.name,
                        dish.status,
                        this.datePipe.transform(dish.created_at, 'dd/MM/yyyy HH:mm:ss'),
                        this.datePipe.transform(dish.prepared_at, 'dd/MM/yyyy HH:mm:ss'),
                        this.datePipe.transform(dish.ready_at, 'dd/MM/yyyy HH:mm:ss')
                    ]);
                    this.cdr.detectChanges();
                },
                error: () => {
                    alert('❌ Falló la solicitud de recetas.');
                },
            });
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
