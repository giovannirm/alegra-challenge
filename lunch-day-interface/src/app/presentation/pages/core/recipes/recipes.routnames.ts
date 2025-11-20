import { RouteValue } from '@shared/interfaces/route-value'
import { CoreRouteNames } from '../core.routenames'

interface RecipeRouteNamesType {
    list: RouteValue
}

export const RecipeRouteNames: RecipeRouteNamesType = {
    list: {
        local: '',
        global: CoreRouteNames.recipes.global,
    },
}
