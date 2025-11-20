import type { Response } from "lunch-day-extension";

const { KitchenController } = require("../infrastructure/controllers/kitchen.controller");

const mockUseCase = {
    getRecipes: jest.fn().mockReturnValue([
        { name: "Mock Recipe", ingredients: [{ name: "Tomato", qty: 2 }] }
    ])
};

const mockRequest = {} as any;
const mockResponse = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
} as unknown as Response;

jest.mock("lunch-day-extension", () => ({
    responseHandler: jest.fn(),
    errorHandler: jest.fn(),
    logger: { debug: jest.fn() },
    HTTP_CODE: { OK: 200 },
    HTTP_STATUS: { SUCCESS: "success" },
    NUM: { TWO: 2 },
}));

describe("KitchenController", () => {
    it("should return recipe list", () => {
        const controller = new KitchenController(mockUseCase as any);
        controller.getRecipes(mockRequest, mockResponse);

        expect(mockUseCase.getRecipes).toHaveBeenCalled();
        const { responseHandler } = require("lunch-day-extension");
        expect(responseHandler).toHaveBeenCalledWith({
            data: mockUseCase.getRecipes(),
            code: 200,
            status: "success",
            res: mockResponse
        });
    });
});
