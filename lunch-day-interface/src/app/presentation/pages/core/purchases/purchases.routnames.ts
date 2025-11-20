import { RouteValue } from '@shared/interfaces/route-value'
import { CoreRouteNames } from '../core.routenames'

interface PurchaseRouteNamesType {
    list: RouteValue
}

export const PurchaseRouteNames: PurchaseRouteNamesType = {
    list: {
        local: '',
        global: CoreRouteNames.purchase_history.global,
    },
}
