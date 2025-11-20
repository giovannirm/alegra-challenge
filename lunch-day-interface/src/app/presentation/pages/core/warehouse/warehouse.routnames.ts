import { RouteValue } from '@shared/interfaces/route-value'
import { CoreRouteNames } from '../core.routenames'

interface WarehouseRouteNamesType {
    list: RouteValue
}

export const WarehouseRouteNames: WarehouseRouteNamesType = {
    list: {
        local: '',
        global: CoreRouteNames.warehouse_inventory.global,
    },
}
