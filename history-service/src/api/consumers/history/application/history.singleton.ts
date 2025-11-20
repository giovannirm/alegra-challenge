import type { IOrderHistory, IPlateHistory, IPurchaseHistory } from '../../../../common/app/contracts';
import type { IIngredientsPurchased, IOrderUpdated, IPlateUpdated } from '../../contracts';
import { HistoryService } from '../../../modules/history/infrastructure/services/history.service';

const { NUM } = require('lunch-day-extension');
const { logger } = require('lunch-day-extension');

export class HistorySingleton {
    private static _instance: HistorySingleton;
    private historyService: HistoryService;
    private orderHistory = new Map<string, IOrderHistory>();
    private plateHistory = new Map<string, IPlateHistory>();

    private constructor() {
        this.historyService = new HistoryService();
    }

    public static get instance(): HistorySingleton {
        if (!HistorySingleton._instance) {
            HistorySingleton._instance = new HistorySingleton();
        }
        return HistorySingleton._instance;
    }

    getHistoryService(): HistoryService {
        return this.historyService;
    }

    addPurchase(event: IIngredientsPurchased) {
        logger.debug(`ADD PURCHASE HISTORY: ${JSON.stringify(event, null, NUM.TWO)}`);
        this.historyService.addPurchase(event);
    }

    addOrder(event: IOrderUpdated) {
        const { orderId, quantity, status, createdAt, preparedAt, readyAt } = event;
        const parseQuantity = typeof quantity === 'number' ? quantity : Number(quantity);
        
        const orderHistory: IOrderHistory = {
            order_id: orderId,
            quantity: parseQuantity,
            created_at: createdAt,
            prepared_at: preparedAt,
            ready_at: readyAt,
            status
        };
        
        this.orderHistory.set(orderId, orderHistory);
        this.historyService.addOrder(orderHistory);
        logger.debug(`ADD ORDER HISTORY: ${orderId}`);
    }

    addPlate(event: IPlateUpdated) {
        const { plateId, order, recipe, status, createdAt, preparedAt, readyAt } = event;
        
        const plateHistory: IPlateHistory = {
            plate_id: plateId,
            order_id: order.orderId,
            recipe,
            created_at: createdAt,
            prepared_at: preparedAt,
            ready_at: readyAt,
            status
        };
        
        this.plateHistory.set(plateId, plateHistory);
        this.historyService.addPlate(plateHistory);
        logger.debug(`ADD PLATE HISTORY: ${plateId}`);
    }

    getPurchases(): IPurchaseHistory[] {
        return this.historyService.getPurchases();
    }

    getOrders(): IOrderHistory[] {
        return this.historyService.getOrders();
    }

    getPlates(): IPlateHistory[] {
        return this.historyService.getPlates();
    }

    clean() {
        this.orderHistory = new Map();
        this.plateHistory = new Map();
        this.historyService = new HistoryService();
    }
}