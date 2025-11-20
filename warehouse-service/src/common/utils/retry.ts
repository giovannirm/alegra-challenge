const { logger } = require('lunch-day-extension');

export interface RetryOptions {
    maxRetries: number;
    delayMs: number;
    exponentialBackoff?: boolean;
    onRetry?: (attempt: number, error: any) => void;
}

export async function retryOperation<T>(
    operation: () => Promise<T>,
    options: RetryOptions,
    context: string = 'Operation'
): Promise<T> {
    const { maxRetries, delayMs, exponentialBackoff = false, onRetry } = options;
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;
            logger.warn(`[${context}] Attempt ${attempt}/${maxRetries} failed:`, error);

            if (onRetry) {
                onRetry(attempt, error);
            }

            if (attempt < maxRetries) {
                const delay = exponentialBackoff ? delayMs * Math.pow(2, attempt - 1) : delayMs;
                logger.debug(`[${context}] Retrying in ${delay}ms...`);
                await new Promise((resolve) => setTimeout(resolve, delay));
            }
        }
    }

    logger.error(`[${context}] All ${maxRetries} attempts failed`);
    throw lastError;
}

