import { Routes } from '@angular/router'
import { WarehouseListComponent } from './warehouse-list/warehouse-list.component'
import { WarehouseRouteNames } from './warehouse.routnames'

export const routes: Routes = [
    {
        path: WarehouseRouteNames.list.local,
        component: WarehouseListComponent,
    },
]
