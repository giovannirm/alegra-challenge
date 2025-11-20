import type { Request, Response } from 'lunch-day-extension';
import type { WarehouseUseCase } from '../../application/warehouse.use.case';

const { errorHandler, HTTP_CODE, HTTP_STATUS, logger, NUM, responseHandler } = require("lunch-day-extension");

export class WarehouseController {
    constructor(private warehouseUseCase: WarehouseUseCase) { }

    async getInventory(req: Request, res: Response) {
        try {
            logger.debug('GET INVENTORY');
            const data = this.warehouseUseCase.getInventory();
            logger.debug(`DATA | ${JSON.stringify(data, null, NUM.TWO)}`);
            responseHandler({ data, code: HTTP_CODE.OK, status: HTTP_STATUS.SUCCESS, res })
        } catch (err: unknown) {
            errorHandler(err, req, res);
        }
    }
}
