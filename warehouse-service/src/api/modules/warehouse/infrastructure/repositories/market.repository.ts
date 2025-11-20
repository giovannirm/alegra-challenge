import type { Producer } from 'kafkajs';
import type { IMarketRepository } from '../../domain/market/market.repository';
import { CircuitBreaker } from '../../../../../common/libs/circuit-breaker';

const { MARKET_API_URL } = require('../../../../../common/app/constants/config');
const { TOPICS } = require('../../../../../common/app/constants/consumer');
const { logger, NUM } = require('lunch-day-extension');

export class MarketRepository implements IMarketRepository {
    private circuitBreaker: CircuitBreaker;
    private producer: Producer;

    constructor(producer: Producer) {
        this.producer = producer;
        this.circuitBreaker = new CircuitBreaker({
            failureThreshold: 3,
            successThreshold: 2,
            timeout: 5000,
            resetTimeout: 30000,
        });
    }

    async buyIngredient(ingredient: string): Promise<number> {
        logger.info(`BUY INGREDIENT | EXECUTE | ${ingredient}`);
        const url = `${MARKET_API_URL}/buy?ingredient=${ingredient.toLowerCase()}`;
        logger.debug(`URL | ${url}`);

        try {
            const sold = await this.circuitBreaker.execute(async () => {
                const resp = await fetch(url);
                
                if (!resp.ok) {
                    throw new Error(`HTTP error! status: ${resp.status}`);
                }
                
                const data = await resp.json();
                logger.debug(`Market API response: ${JSON.stringify(data, null, NUM.TWO)}`);
                
                return data.quantitySold || 0;
            });

            if (sold > 0) {
                await this.publishPurchaseEvent(ingredient, sold);
                logger.info(`Bought ${sold} of ${ingredient} from market`);
            }

            return sold;
        } catch (error) {
            logger.error(`Error buying ${ingredient} from market:`, error);
            throw error;
        }
    }

    private async publishPurchaseEvent(ingredient: string, quantity: number): Promise<void> {
        try {
            await this.producer.send({
                topic: TOPICS.INGREDIENTS_PURCHASED,
                messages: [
                    {
                        key: ingredient,
                        value: JSON.stringify({
                            ingredient,
                            sold: quantity,
                            timestamp: new Date().toISOString(),
                        }),
                    },
                ],
            });
        } catch (error) {
            logger.error(`Error publishing purchase event for ${ingredient}:`, error);
            throw error;
        }
    }

    getCircuitBreakerState(): string {
        return this.circuitBreaker.getState();
    }

    resetCircuitBreaker(): void {
        this.circuitBreaker.reset();
    }
}

