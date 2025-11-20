import { Routes } from '@angular/router'
import { RecipeListComponent } from './recipe-list/recipe-list.component'
import { RecipeRouteNames } from './recipes.routnames'

export const routes: Routes = [
    {
        path: RecipeRouteNames.list.local,
        component: RecipeListComponent,
    },
]
