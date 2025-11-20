const { logger } = require('lunch-day-extension');
const { initialize } = require('./container');

async function bootstrap() {
    try {
        await initialize();
        logger.info('Initialization completed successfully.');
    } catch (err) {
        if (err instanceof Error) {
            logger.error('Error during initialization:', err);
        } else {
            logger.error('Unexpected error during initialization', err);
        }
    }
}

bootstrap();
