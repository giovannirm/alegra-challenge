const { HTTP_METHOD, Router } = require('lunch-day-extension');
const { HistoryUseCase } = require('../../application/history.use.case');
const { HistoryController } = require('../controllers/history.controller');
const { HistorySingleton } = require('../../../consumers/history/application/history.singleton');

const historyRouter = new Router();

// Dependency Injection - Using Singleton's HistoryService
const historySingleton = HistorySingleton.instance;
const historyService = historySingleton.getHistoryService();
const historyUseCase = new HistoryUseCase(historyService);
const historyController = new HistoryController(historyUseCase);

historyRouter.add(HTTP_METHOD.GET, "/purchases", historyController.getPurchases.bind(historyController));
historyRouter.add(HTTP_METHOD.GET, "/orders", historyController.getOrders.bind(historyController));
historyRouter.add(HTTP_METHOD.GET, "/plates", historyController.getPlates.bind(historyController));

export default historyRouter;
