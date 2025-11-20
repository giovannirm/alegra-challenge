import { HistoryDishProvider } from "./history/dish/dish.provider";
import { HistoryOrderProvider } from "./history/order/order.provider";
import { HistoryPurchaseProvider } from "./history/purchase/purchase.provider";
import { OrderProvider } from "./order/order.provider";
import { RecipeProvider } from "./recipe/recipe.provider";
import { WarehouseProvider } from "./warehouse/warehouse.provider";

export const InfrastructureProviders = [
    ...OrderProvider,
    ...HistoryOrderProvider,
    ...HistoryDishProvider,
    ...HistoryPurchaseProvider,
    ...WarehouseProvider,
    ...RecipeProvider
]
