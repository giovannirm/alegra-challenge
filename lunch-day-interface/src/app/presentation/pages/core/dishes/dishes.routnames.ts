import { RouteValue } from '@shared/interfaces/route-value'
import { CoreRouteNames } from '../core.routenames'

interface DishRouteNamesType {
    list: RouteValue
}

export const DishRouteNames: DishRouteNamesType = {
    list: {
        local: '',
        global: CoreRouteNames.dish_orders_history.global,
    },
}
