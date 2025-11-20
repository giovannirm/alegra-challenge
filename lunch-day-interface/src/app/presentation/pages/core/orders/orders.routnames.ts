import { RouteValue } from '@shared/interfaces/route-value'
import { CoreRouteNames } from '../core.routenames'

interface OrderRouteNamesType {
    list: RouteValue
}

export const OrderRouteNames: OrderRouteNamesType = {
    list: {
        local: '',
        global: CoreRouteNames.orders_history.global,
    },
}
