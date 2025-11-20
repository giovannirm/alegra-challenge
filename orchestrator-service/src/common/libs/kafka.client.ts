import { type Consumer, type Producer } from 'kafkajs';

const { Kafka, logLevel } = require('kafkajs');
const { logger } = require('lunch-day-extension');
const { KAFKA_BROKER, KAFKA_CLIENT_ID } = require('../app/constants/config');

let producerPromise: Promise<Producer> | null = null;
let consumerPromise: Promise<Consumer> | null = null;

export async function getKafkaProducer(): Promise<Producer> {
    if (producerPromise) return producerPromise;

    producerPromise = (async () => {
        const kafka = new Kafka({
            clientId: KAFKA_CLIENT_ID,
            brokers: [KAFKA_BROKER],
            logLevel: logLevel.ERROR
        });
        const producer = kafka.producer();
        await producer.connect();
        logger.info("Kafka producer connected");
        return producer;
    })();

    return producerPromise;
}

export async function getKafkaConsumer(): Promise<Consumer> {
    if (consumerPromise) return consumerPromise;

    consumerPromise = (async () => {
        const kafka = new Kafka({
            clientId: KAFKA_CLIENT_ID,
            brokers: [KAFKA_BROKER],
            logLevel: logLevel.ERROR
        });
        const consumer = kafka.consumer({
            groupId: `${KAFKA_CLIENT_ID}-group`,
            sessionTimeout: 30000,
            heartbeatInterval: 3000
        });
        await consumer.connect();
        logger.info("Kafka consumer connected");
        return consumer;
    })();

    return consumerPromise;
}

