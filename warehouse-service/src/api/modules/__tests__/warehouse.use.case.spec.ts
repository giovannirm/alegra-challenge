const { WarehouseUseCase } = require("../warehouse/application/warehouse.use.case");

jest.mock("../../consumers/contracts", () => ({
    stock: {
        Tomato: 10,
        Cheese: 4
    }
}));

describe("WarehouseUseCase", () => {
    it("should return current inventory from stock", () => {
        const useCase = new WarehouseUseCase();
        const inventory = useCase.getInventory();

        expect(inventory).toEqual({ Tomato: 10, Cheese: 4 });
    });
});
