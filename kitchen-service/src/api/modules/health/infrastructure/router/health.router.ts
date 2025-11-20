const { HTTP_METHOD, Router } = require('lunch-day-extension');
const { HealthUseCase } = require('../../application/health.use.case');
const { HealthController } = require('../controllers/health.controller');

const healthRouter = new Router();

const healthUseCase = new HealthUseCase()
const healthController = new HealthController(healthUseCase)

healthRouter.add(HTTP_METHOD.GET, "/", healthController.health.bind(healthController));

export default healthRouter;
