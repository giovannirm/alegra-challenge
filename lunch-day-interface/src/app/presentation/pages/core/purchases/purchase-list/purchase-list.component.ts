import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { PurchaseRepository } from '@core/services/history/purchase/purchase.repository';
import { Subject, takeUntil } from 'rxjs';
import { TableComponent } from "../../../../organisms/table/table.component";

@Component({
    standalone: true,
    selector: 'app-purchase',
    imports: [TableComponent],
    templateUrl: './purchase-list.component.html',
    styleUrl: './purchase-list.component.sass',
    providers: [DatePipe]
})
export class PurchaseListComponent {
headers = ['Ingrediente', 'Cantidad', 'Fecha de compra'];
    data: any[][] = [];

    private destroy$ = new Subject<void>();

    constructor(
        private purchaseRepository: PurchaseRepository,
        private datePipe: DatePipe, 
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.initPurchases();
    }

    initPurchases() {
        this.purchaseRepository.getPurchases()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: ({ data }) => {
                    this.data = data.map(purchase => [
                        purchase.ingredient,
                        purchase.sold.toString(),
                        this.datePipe.transform(purchase.timestamp, 'dd/MM/yyyy HH:mm:ss'),
                    ]);
                    this.cdr.detectChanges();
                },
                error: () => {
                    alert('❌ Falló la solicitud de compras.');
                },
            });
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
