import type { Response } from "lunch-day-extension";
const { WarehouseController } = require("../warehouse/infrastructure/controllers/warehouse.controller");

const mockUseCase = {
    getInventory: jest.fn().mockReturnValue({ Tomato: 5, Onion: 3 })
};

const mockRequest = {} as any;
const mockResponse = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
} as unknown as Response

jest.mock("lunch-day-extension", () => ({
    responseHandler: jest.fn(),
    errorHandler: jest.fn(),
    logger: { debug: jest.fn(), info: jest.fn(), error: jest.fn() },
    HTTP_CODE: { OK: 200 },
    HTTP_STATUS: { SUCCESS: "success" },
    NUM: { TWO: 2 }
}));

describe("WarehouseController", () => {
    it("should respond with inventory data", async () => {
        const controller = new WarehouseController(mockUseCase as any);
        await controller.create(mockRequest, mockResponse);

        const { responseHandler } = require("lunch-day-extension");
        expect(mockUseCase.getInventory).toHaveBeenCalled();
        expect(responseHandler).toHaveBeenCalledWith({
            data: { Tomato: 5, Onion: 3 },
            code: 200,
            status: "success",
            res: mockResponse
        });
    });
});
