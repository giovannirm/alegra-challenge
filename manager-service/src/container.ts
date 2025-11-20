import type { AppServerOptions } from 'lunch-day-extension';

const healthRouter = require('./api/modules/health/infrastructure/router/health.router');
const managerRouter = require('./api/modules/manager/infrastructure/router/manager.router');

const { AppServer, logger } = require('lunch-day-extension');
const { API_VERSION, BACKEND_URL, CORS_OPTIONS, DEFAULT_PORT, MESSAGE_API } = require('./common/app/constants/config');
const { CONTAINER_ERROR } = require('./common/app/enums/config');
const { getKafkaProducer } = require('./common/libs/kafka.client');

function initializeServer() {
    const options: AppServerOptions = {
        apiVersion: API_VERSION,
        backendUrl: BACKEND_URL,
        corsOptions: CORS_OPTIONS,
        defaultPort: DEFAULT_PORT,
        messageApi: MESSAGE_API
    };

    const app = new AppServer(options);

    app.mount(`/${API_VERSION}/health`, healthRouter.default);
    app.mount(`/${API_VERSION}/manager`, managerRouter.default);

    app.start();
}

async function initializeContainer() {
    await getKafkaProducer();
}

async function setupShutdown() {
    const shutdown = async () => {
        try {
            logger.info('Shutdown initiated...');
            const producer = await getKafkaProducer();
            await producer.disconnect();
            logger.info('Kafka producer disconnected');
            process.exit(0);
        } catch (error) {
            logger.error('Error during shutdown', error);
            process.exit(1);
        }
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

export async function initialize() {
    try {
        await initializeContainer();
        logger.info("Container initialized successfully");
        initializeServer();
        logger.info("Server initialized successfully");
        await setupShutdown();
    } catch (error) {
        logger.error("An error occurred while initializing the server", error);
        throw new Error(CONTAINER_ERROR.ERROR_STARTING_SERVER);
    }
}