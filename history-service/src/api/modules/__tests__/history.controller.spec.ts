const { HistoryController } = require("../history/infrastructure/controllers/history.controller");

const mockUseCase = {
    getPurchases: jest.fn().mockReturnValue([{ ingredient: "Lettuce" }]),
    getOrders: jest.fn().mockReturnValue([{ order_id: "10" }]),
    getPlates: jest.fn().mockReturnValue([{ plate_id: "20" }])
};

const mockReq = {} as any;
const mockRes = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
};

jest.mock("lunch-day-extension", () => ({
    logger: { debug: jest.fn() },
    responseHandler: jest.fn(),
    errorHandler: jest.fn(),
    HTTP_CODE: { OK: 200 },
    HTTP_STATUS: { SUCCESS: "success" },
    NUM: { TWO: 2 }
}));

describe("HistoryController", () => {
    it("should handle getPurchases", () => {
        const controller = new HistoryController(mockUseCase as any);
        controller.getPurchases(mockReq, mockRes);
        expect(mockUseCase.getPurchases).toHaveBeenCalled();
    });

    it("should handle getOrders", () => {
        const controller = new HistoryController(mockUseCase as any);
        controller.getOrders(mockReq, mockRes);
        expect(mockUseCase.getOrders).toHaveBeenCalled();
    });

    it("should handle getPlates", () => {
        const controller = new HistoryController(mockUseCase as any);
        controller.getPlates(mockReq, mockRes);
        expect(mockUseCase.getPlates).toHaveBeenCalled();
    });
});
