import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { OrderRepository } from '@core/services/history/order/order.repository';
import { Subject, takeUntil } from 'rxjs';
import { TableComponent } from "../../../../organisms/table/table.component";

@Component({
    standalone: true,
    selector: 'app-order',
    imports: [TableComponent],
    templateUrl: './order-list.component.html',
    styleUrl: './order-list.component.sass',
    providers: [DatePipe]
})
export class OrderListComponent {
    headers = ['ID Orden', 'Cantidad', 'Estado', 'Fecha Creación', 'Fecha Preparación', 'Fecha Completado'];
    data: any[][] = [];

    private destroy$ = new Subject<void>();

    constructor(
        private orderRepository: OrderRepository,
        private datePipe: DatePipe,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.initOrders();
    }

    initOrders() {
        this.orderRepository.getOrders()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: ({ data }) => {
                    this.data = data.map(order => [
                        order.order_id,
                        order.quantity.toString(),
                        order.status,
                        this.datePipe.transform(order.created_at, 'dd/MM/yyyy HH:mm:ss'),
                        this.datePipe.transform(order.prepared_at, 'dd/MM/yyyy HH:mm:ss'),
                        this.datePipe.transform(order.ready_at, 'dd/MM/yyyy HH:mm:ss')
                    ]);
                    this.cdr.detectChanges();
                },
                error: () => {
                    alert('❌ Falló la solicitud de órdenes.');
                },
            });
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
