import { InventoryService } from '../services/inventory.service';

const { HTTP_METHOD, Router } = require('lunch-day-extension');
const { WarehouseUseCase } = require('../../application/warehouse.use.case');
const { WarehouseController } = require('../controllers/warehouse.controller');
const { stock } = require('../../../../consumers/contracts');

const warehouseRouter = new Router();

// Dependency Injection
const inventoryService = new InventoryService(stock);
const warehouseUseCase = new WarehouseUseCase(inventoryService);
const warehouseController = new WarehouseController(warehouseUseCase);

warehouseRouter.add(HTTP_METHOD.GET, "/inventory", warehouseController.getInventory.bind(warehouseController));

export default warehouseRouter;
