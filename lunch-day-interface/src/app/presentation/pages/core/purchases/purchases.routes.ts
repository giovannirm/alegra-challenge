import { Routes } from '@angular/router'
import { PurchaseListComponent } from './purchase-list/purchase-list.component'
import { PurchaseRouteNames } from './purchases.routnames'

export const routes: Routes = [
    {
        path: PurchaseRouteNames.list.local,
        component: PurchaseListComponent,
    },
]
