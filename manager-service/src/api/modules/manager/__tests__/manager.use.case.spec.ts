const { TOPICS } = require("../../../../common/app/constants/consumer");
const { getKafkaProducer } = require("../../../../common/libs/kafka.client");
const { ManagerUseCase } = require("../application/manager.use.case");

jest.mock("../../../../common/libs/kafka.client");

describe("ManagerUseCase", () => {
    const mockSend = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        (getKafkaProducer as jest.Mock).mockResolvedValue({ send: mockSend });
    });

    it("should publish two messages to Kafka", async () => {
        const useCase = new ManagerUseCase();
        const order = {
            order_id: "5b4a7821-fd0f-42bb-8524-f5dc10932868",
            quantity: 3
        };

        await useCase.publishOrder(order);

        expect(getKafkaProducer).toHaveBeenCalled();
        expect(mockSend).toHaveBeenCalledTimes(2);

        const firstCall = mockSend.mock.calls[0][0];
        const secondCall = mockSend.mock.calls[1][0];

        expect(firstCall.topic).toBe(TOPICS.ORDER_REQUESTED);
        expect(secondCall.topic).toBe(TOPICS.ORDER_UPDATED);
    });
});
