import type { IOrderHistory, IPurchaseHistory } from '../../../../../common/app/contracts';

export interface IHistoryService {
    addPurchase(purchase: IPurchaseHistory): void;
    addOrder(order: IOrderHistory): void;
    addPlate(plate: IOrderHistory): void;
    getPurchases(): IPurchaseHistory[];
    getOrders(): IOrderHistory[];
    getPlates(): IOrderHistory[];
}

