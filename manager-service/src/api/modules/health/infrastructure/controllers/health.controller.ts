import type { Request, Response } from 'lunch-day-extension';
import type { HealthUseCase } from '../../application/health.use.case';

const { errorHandler, HTTP_CODE, HTTP_STATUS, responseHandler, logger } = require('lunch-day-extension');

export class HealthController {
    constructor(private healthUseCase: HealthUseCase) { }

    health(req: Request, res: Response) {
        logger.debug("HEALTH CONTROLLER | CREATE");
        try {
            const data = this.healthUseCase.health()
            responseHandler({ data, code: HTTP_CODE.OK, status: HTTP_STATUS.SUCCESS, res })
        } catch (err: unknown) {
            errorHandler(err, req, res);
        }
    }
}
