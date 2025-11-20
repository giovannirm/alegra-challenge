const { HistorySingleton } = require("../../consumers/history/application/history.singleton");
const { HistoryUseCase } = require("../history/application/history.use.case");

jest.mock("../../consumers/history/application/history.singleton");

describe("HistoryUseCase", () => {
    const mockSingleton = {
        getPurchases: jest.fn().mockReturnValue([{ ingredient: "Tomato", sold: 3 }]),
        getOrders: jest.fn().mockReturnValue([{ order_id: "1", status: "done" }]),
        getPlates: jest.fn().mockReturnValue([{ plate_id: "1", status: "ready" }])
    };

    beforeEach(() => {
        (HistorySingleton as any).instance = mockSingleton;
    });

    it("should return purchases from singleton", () => {
        const useCase = new HistoryUseCase();
        const result = useCase.getPurchases();
        expect(mockSingleton.getPurchases).toHaveBeenCalled();
        expect(result.length).toBe(1);
    });

    it("should return orders from singleton", () => {
        const useCase = new HistoryUseCase();
        const result = useCase.getOrders();
        expect(mockSingleton.getOrders).toHaveBeenCalled();
        expect(result.length).toBe(1);
    });

    it("should return plates from singleton", () => {
        const useCase = new HistoryUseCase();
        const result = useCase.getPlates();
        expect(mockSingleton.getPlates).toHaveBeenCalled();
        expect(result.length).toBe(1);
    });
});