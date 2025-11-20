import type { IHistoryService } from '../../domain/history/history.service';
import type { IOrderHistory, IPurchaseHistory } from '../../../../../common/app/contracts';

const { logger } = require('lunch-day-extension');

export class HistoryService implements IHistoryService {
    private purchases: IPurchaseHistory[] = [];
    private orders: IOrderHistory[] = [];
    private plates: IOrderHistory[] = [];

    addPurchase(purchase: IPurchaseHistory): void {
        this.purchases.push(purchase);
        logger.debug(`Purchase added to history: ${purchase.ingredient}`);
    }

    addOrder(order: IOrderHistory): void {
        this.orders.push(order);
        logger.debug(`Order added to history: ${order.order_id}`);
    }

    addPlate(plate: IOrderHistory): void {
        this.plates.push(plate);
        logger.debug(`Plate added to history`);
    }

    getPurchases(): IPurchaseHistory[] {
        return [...this.purchases];
    }

    getOrders(): IOrderHistory[] {
        return [...this.orders];
    }

    getPlates(): IOrderHistory[] {
        return [...this.plates];
    }
}

