import type { Request, Response } from 'lunch-day-extension';
import type { HistoryUseCase } from '../../application/history.use.case';

const { errorHandler, HTTP_CODE, HTTP_STATUS, logger, NUM, responseHandler } = require("lunch-day-extension");

export class HistoryController {
    constructor(private historyUseCase: HistoryUseCase) { }

    getPurchases(req: Request, res: Response) {
        try {
            logger.debug('GET PURCHASES');
            const data = this.historyUseCase.getPurchases();
            logger.debug(`PURCHASES DATA | ${JSON.stringify(data, null, NUM.TWO)}`);
            responseHandler({ data, code: HTTP_CODE.OK, status: HTTP_STATUS.SUCCESS, res })
        } catch (err: unknown) {
            errorHandler(err, req, res);
        }
    }

    getOrders(req: Request, res: Response) {
        try {
            logger.debug('GET ORDERS');
            const data = this.historyUseCase.getOrders();
            logger.debug(`ORDERS DATA | ${JSON.stringify(data, null, NUM.TWO)}`);
            responseHandler({ data, code: HTTP_CODE.OK, status: HTTP_STATUS.SUCCESS, res })
        } catch (err: unknown) {
            errorHandler(err, req, res);
        }
    }
    
    getPlates(req: Request, res: Response) {
        try {
            logger.debug('GET PLATES');
            const data = this.historyUseCase.getPlates();
            logger.debug(`PLATES DATA | ${JSON.stringify(data, null, NUM.TWO)}`);
            responseHandler({ data, code: HTTP_CODE.OK, status: HTTP_STATUS.SUCCESS, res })
        } catch (err: unknown) {
            errorHandler(err, req, res);
        }
    }
}
