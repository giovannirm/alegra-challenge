import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { WarehouseRepository } from '@core/services/history/warehouse/warehouse.repository';
import { Subject, takeUntil } from 'rxjs';
import { TableComponent } from "../../../../organisms/table/table.component";

@Component({
    standalone: true,
    selector: 'app-warehouse',
    templateUrl: './warehouse-list.component.html',
    styleUrl: './warehouse-list.component.sass',
    imports: [TableComponent],
})
export class WarehouseListComponent implements OnInit, OnDestroy {
    headers = ['Ingrediente', 'Stock'];
    data: string[][] = [];

    private destroy$ = new Subject<void>();

    constructor(
        private warehouseRepository: WarehouseRepository,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.initWarehouses();
    }

    initWarehouses() {
        this.warehouseRepository.getWarehouse()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: ({ data }) => {
                    this.data = Object.entries(data).map(
                        ([ingredient, stock]) => [ingredient, String(stock)]
                    );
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
