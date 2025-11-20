import type { IOrderHistory, IPurchaseHistory } from '../../../../common/app/contracts';
import type { IHistoryService } from '../domain/history/history.service';

const { logger } = require('lunch-day-extension');

export class HistoryUseCase {
    constructor(private historyService: IHistoryService) {}

    getPurchases(): IPurchaseHistory[] {
        logger.debug('GET PURCHASES | EXECUTE');
        return this.historyService.getPurchases();
    }

    getOrders(): IOrderHistory[] {
        logger.debug('GET ORDERS | EXECUTE');
        return this.historyService.getOrders();
    }

    getPlates(): IOrderHistory[] {
        logger.debug('GET PLATES | EXECUTE');
        return this.historyService.getPlates();
    }
}