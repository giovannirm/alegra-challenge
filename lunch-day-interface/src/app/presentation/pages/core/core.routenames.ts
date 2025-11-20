import { AppRouteNames } from 'src/app/app.routenames'
import { RouteValue } from 'src/app/shared/interfaces/route-value'

type CoreRouteNames = {
    dashboard: RouteValue
    orders_history: RouteValue
    warehouse_inventory: RouteValue
    purchase_history: RouteValue
    dish_orders_history: RouteValue
    recipes: RouteValue

}

export const CoreRouteNames: CoreRouteNames = {
    dashboard: {
        local: 'dashboard',
        global: AppRouteNames.core + '/dashboard',
    },
    orders_history: {
        local: 'orders-history',
        global: AppRouteNames.core + '/orders-history',
    },
    warehouse_inventory: {
        local: 'warehouse-inventory',
        global: AppRouteNames.core + '/warehouse-inventory',
    },
    purchase_history: {
        local: 'purchase-history',
        global: AppRouteNames.core + '/purchase-history',
    },
    dish_orders_history: {
        local: 'dish-orders-history',
        global: AppRouteNames.core + '/dish-orders-history',
    },
    recipes: {
        local: 'recipes',
        global: AppRouteNames.core + '/recipes',
    },
}
