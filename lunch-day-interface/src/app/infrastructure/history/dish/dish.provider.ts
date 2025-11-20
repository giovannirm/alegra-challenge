import { DishRepository } from "@core/services/history/dish/dish.repository";
import { DishRepositoryService } from "./dish.repository.service";

export const HistoryDishProvider = [
    {
        provide: DishRepository,
        useClass: DishRepositoryService,
    },
]
