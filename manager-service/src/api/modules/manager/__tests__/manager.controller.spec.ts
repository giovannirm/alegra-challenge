const { ManagerController } = require("../infrastructure/controllers/manager.controller");

const mockUseCase = { publishOrder: jest.fn() };
const mockRequest = {
    body: {
        order_id: "89220a9a-b843-4d41-83aa-34a16deca0ce	",
        quantity: 5
    },
};
const mockResponse = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
};

jest.mock("lunch-day-extension", () => ({
    responseHandler: jest.fn(),
    errorHandler: jest.fn(),
    logger: { debug: jest.fn() },
    HTTP_CODE: { OK: 200 },
    HTTP_STATUS: { SUCCESS: "success" },
    NUM: { TWO: 2 },
}));

describe("ManagerController", () => {
    it("should respond with success after publishing order", async () => {
        const controller = new ManagerController(mockUseCase);
        await controller.create(mockRequest as any, mockResponse as any);

        expect(mockUseCase.publishOrder).toHaveBeenCalledWith({
            order_id: "89220a9a-b843-4d41-83aa-34a16deca0ce	",
            quantity: 5,
        });

        const { responseHandler } = require("lunch-day-extension");
        expect(responseHandler).toHaveBeenCalledWith({
            code: 200,
            status: "success",
            res: mockResponse,
        });
    });
});
