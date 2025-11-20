const { logger } = require('lunch-day-extension');
const { getKafkaProducer, getKafkaConsumer } = require('./common/libs/kafka.client');
const { InMemorySagaRepository } = require('./infrastructure/sagas/saga-repository.memory');
const { SagaOrchestrator } = require('./application/saga-orchestrator');
const { registerSagaConsumers } = require('./infrastructure/consumers/saga.consumer');

async function bootstrap() {
    try {
        logger.info('🚀 Starting Orchestrator Service...');
        
        // Inicializar Kafka
        const producer = await getKafkaProducer();
        const consumer = await getKafkaConsumer();
        
        // Inicializar repositorio
        const sagaRepository = new InMemorySagaRepository();
        
        // Inicializar orquestador
        const orchestrator = new SagaOrchestrator(sagaRepository, producer);
        
        // Registrar consumers
        await registerSagaConsumers(consumer, orchestrator);
        
        logger.info('✅ Orchestrator Service is running');
        logger.info('=============================================');
        
    } catch (error) {
        logger.error('Failed to start Orchestrator Service:', error);
        process.exit(1);
    }
}

// Manejo de señales de terminación
process.on('SIGINT', async () => {
    logger.info('Received SIGINT, shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    logger.info('Received SIGTERM, shutting down gracefully...');
    process.exit(0);
});

bootstrap();

