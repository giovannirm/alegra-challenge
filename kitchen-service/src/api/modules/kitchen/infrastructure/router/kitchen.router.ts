import { RecipeService } from '../services/recipe.service';

const { HTTP_METHOD, Router } = require('lunch-day-extension');
const { KitchenUseCase } = require('../../application/kitchen.use.case');
const { KitchenController } = require('../controllers/kitchen.controller');
const { recipes } = require('../../../../common/recipes');

const kitchenRouter = new Router();

// Dependency Injection
const recipeService = new RecipeService(recipes);
const kitchenUseCase = new KitchenUseCase(recipeService);
const kitchenController = new KitchenController(kitchenUseCase);

kitchenRouter.add(HTTP_METHOD.GET, "/recipes", kitchenController.getRecipes.bind(kitchenController));

export default kitchenRouter;
