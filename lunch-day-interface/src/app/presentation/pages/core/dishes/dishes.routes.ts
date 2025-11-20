import { Routes } from '@angular/router'
import { DishListComponent } from './dish-list/dish-list.component'
import { DishRouteNames } from './dishes.routnames'

export const routes: Routes = [
    {
        path: DishRouteNames.list.local,
        component: DishListComponent,
    },
]
