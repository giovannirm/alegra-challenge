import type { Consumer } from 'kafkajs';

const { logger, NUM } = require('lunch-day-extension');
const { TOPICS } = require('../../../../common/app/constants/consumer');
const { getKafkaConsumer } = require('../../../../common/libs/kafka.client');
const { HistorySingleton } = require('../application/history.singleton');

export async function registerHistory() {
    const history = HistorySingleton.instance;
    const consumer: Consumer = await getKafkaConsumer();
    await consumer.subscribe({ topic: TOPICS.INGREDIENTS_PURCHASED, fromBeginning: true });
    await consumer.subscribe({ topic: TOPICS.ORDER_UPDATED, fromBeginning: true });
    await consumer.subscribe({ topic: TOPICS.PLATE_UPDATED, fromBeginning: true });

    await consumer.run({
        eachMessage: async ({ topic, message }) => {
            logger.info("REGISTER HISTORY");
            logger.debug(`TOPIC: ${topic}`);
            const payload = JSON.parse(message.value!.toString());
            logger.debug(`PAYLOAD: ${JSON.stringify(payload, null, NUM.TWO)}`);

            if (topic === TOPICS.INGREDIENTS_PURCHASED) {
                history.addPurchase(payload);
            } else if (topic === TOPICS.ORDER_UPDATED) {
                history.addOrder(payload);
            } else if (topic === TOPICS.PLATE_UPDATED) {
                history.addPlate(payload);
            }
        }
    });
}
