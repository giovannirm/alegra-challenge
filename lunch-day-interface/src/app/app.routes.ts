import { Routes } from '@angular/router';
import { AppRouteNames } from './app.routenames';

export const routes: Routes = [
    {
        path: AppRouteNames.core,
        loadChildren: () => import('./presentation/pages/core/core.routes').then(m => m.routes),
    },
    {
        path: '',
        redirectTo: AppRouteNames.core,
        pathMatch: 'full',
    },
]
