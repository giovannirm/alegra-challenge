import { Routes } from '@angular/router'
import { LayoutCoreComponent } from '@presentation/layout/layout-core/layout-core.component'
import { DashboardComponent } from '@presentation/organisms/dashboard/dashboard.component'
import { CoreRouteNames } from './core.routenames'

export const routes: Routes = [
    {
        path: '',
        component: LayoutCoreComponent,
        children: [
            {
                path: CoreRouteNames.dashboard.local,
                component: DashboardComponent,
            },
            {
                path: CoreRouteNames.orders_history.local,
                loadChildren: () => import('./orders/orders.routes').then(m => m.routes),
            },
            {
                path: CoreRouteNames.warehouse_inventory.local,
                loadChildren: () => import('./warehouse/warehouse.routes').then(m => m.routes),
            },
            {
                path: CoreRouteNames.purchase_history.local,
                loadChildren: () => import('./purchases/purchases.routes').then(m => m.routes),
            },
            {
                path: CoreRouteNames.dish_orders_history.local,
                loadChildren: () => import('./dishes/dishes.routes').then(m => m.routes),
            },
            {
                path: CoreRouteNames.recipes.local,
                loadChildren: () => import('./recipes/recipes.routes').then(m => m.routes),
            },
            {
                path: '',
                redirectTo: CoreRouteNames.dashboard.local,
                pathMatch: 'full',
            },
        ],
    },
]
