import type { Request, Response } from 'lunch-day-extension';
import type { KitchenUseCase } from '../../application/kitchen.use.case';

const { errorHandler, HTTP_CODE, HTTP_STATUS, logger, NUM, responseHandler } = require("lunch-day-extension");

export class KitchenController {
    constructor(private kitchenUseCase: KitchenUseCase) { }

    getRecipes(req: Request, res: Response) {
        try {
            logger.debug('GET RECIPES');
            const data = this.kitchenUseCase.getRecipes();
            logger.debug(`DATA | ${JSON.stringify(data, null, NUM.TWO)}`);
            responseHandler({ data, code: HTTP_CODE.OK, status: HTTP_STATUS.SUCCESS, res })
        } catch (err: unknown) {
            errorHandler(err, req, res);
        }
    }
}
