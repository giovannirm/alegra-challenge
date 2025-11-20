import { NgClass } from '@angular/common'
import { Component, OnInit } from '@angular/core'
import { CoreRouteNames } from '@presentation/pages/core/core.routenames'
import { SidebarService } from '@presentation/shared/services/sidebar.service'
import { IImg } from '@shared/interfaces/components/img.dto'
import { MenuComponent } from '../menu/menu.component'

export interface IItem {
    label: string
    img?: IImg
    routerLink?: string[]
    visible: boolean
    items?: IItem[]
}

export interface IItemGroup {
    label: string
    items: IItem[]
}

@Component({
    standalone: true,
    selector: 'app-sidebar',
    templateUrl: './sidebar.component.html',
    styleUrl: './sidebar.component.sass',
    imports: [NgClass, MenuComponent],
})
export class SidebarComponent implements OnInit {
    isSidebarVisible = true
    items: IItemGroup[] = []

    constructor(
        private sidebarService: SidebarService,
    ) {
        this.items = [
            {
                label: '',
                items: [
                    {
                        label: 'Solicitar órdenes',
                        img: {
                            src: 'order_requested',
                            alt: 'Solicitar órdenes',
                        },
                        routerLink: [CoreRouteNames.dashboard.local],
                        visible: true,
                    },
                    {
                        label: 'Historial de órdenes',
                        img: {
                            src: 'orders_history',
                            alt: 'Historial de órdenes',
                        },
                        routerLink: [CoreRouteNames.orders_history.local],
                        visible: true,
                    },
                    {
                        label: 'Inventario de bodega',
                        img: {
                            src: 'warehouse_inventory',
                            alt: 'Inventario de bodega',
                        },
                        routerLink: [CoreRouteNames.warehouse_inventory.local],
                        visible: true
                    },
                    {
                        label: 'Historial de compras',
                        img: {
                            src: 'purchase_history',
                            alt: 'Historial de compras',
                        },
                        routerLink: [CoreRouteNames.purchase_history.local],
                        visible: true
                    },
                    {
                        label: 'Historial de órdenes de platos',
                        img: {
                            src: 'dish_orders_history',
                            alt: 'Facturas',
                        },
                        routerLink: [CoreRouteNames.dish_orders_history.local],
                        visible: true
                    },
                    {
                        label: 'Recetas',
                        img: {
                            src: 'recipes',
                            alt: 'Recetas',
                        },
                        routerLink: [CoreRouteNames.recipes.local],
                        visible: true
                    },
                ],
            },
        ]
    }

    ngOnInit() {
        this.sidebarService.sidebarVisibility$.subscribe(isVisible => {
            this.isSidebarVisible = isVisible
        })
    }
}
