import type { Request, Response } from 'lunch-day-extension';
import type { ManagerUseCase } from '../../application/manager.use.case';
import type { OrderEntity } from '../../domain/order/order.entity';

const { errorHandler, HTTP_CODE, HTTP_STATUS, logger, NUM, responseHandler } = require("lunch-day-extension");

export class ManagerController {
    constructor(private managerUseCase: ManagerUseCase) { }

    async create(req: Request, res: Response) {
        logger.debug("MANAGER CONTROLLER | CREATE");        
        try {
            logger.debug(`REQUEST ${JSON.stringify(req.body, null, NUM.TWO)}`);
            const { order_id, quantity } = req.body;
            
            const { Validators } = require('../../../../common/utils/validators');
            const validation = Validators.isValidOrder({ order_id, quantity });
            
            if (!validation.valid) {
                return responseHandler({ 
                    code: HTTP_CODE.BAD_REQUEST, 
                    status: HTTP_STATUS.ERROR, 
                    message: `Validation errors: ${validation.errors.join(', ')}`,
                    res 
                });
            }

            const body: OrderEntity = {
                order_id,
                quantity,
            };
            
            await this.managerUseCase.publishOrder(body);
            responseHandler({ code: HTTP_CODE.OK, status: HTTP_STATUS.SUCCESS, res })
        } catch (err: unknown) {
            errorHandler(err, req, res);
        }
    }
}
