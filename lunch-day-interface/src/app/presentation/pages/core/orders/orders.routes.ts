import { Routes } from '@angular/router'
import { OrderListComponent } from './order-list/order-list.component'
import { OrderRouteNames } from './orders.routnames'

export const routes: Routes = [
    {
        path: OrderRouteNames.list.local,
        component: OrderListComponent,
    },
]
