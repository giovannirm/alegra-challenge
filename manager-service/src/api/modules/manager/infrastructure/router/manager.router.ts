import { KafkaProducerRepository } from '../repositories/kafka-producer.repository';

const { HTTP_METHOD, Router } = require('lunch-day-extension');
const { ManagerUseCase } = require('../../application/manager.use.case');
const { ManagerController } = require('../controllers/manager.controller');
const { getKafkaProducer } = require('../../../../../common/libs/kafka.client');

const managerRouter = new Router();

// Dependency Injection
async function initializeRouter() {
    const producer = await getKafkaProducer();
    const kafkaProducerRepository = new KafkaProducerRepository(producer);
    const managerUseCase = new ManagerUseCase(kafkaProducerRepository);
    const managerController = new ManagerController(managerUseCase);

    managerRouter.add(HTTP_METHOD.POST, "/order", managerController.create.bind(managerController));
}

initializeRouter().catch(console.error);

export default managerRouter;
