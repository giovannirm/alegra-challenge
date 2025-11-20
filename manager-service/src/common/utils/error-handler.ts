const { logger } = require('lunch-day-extension');

export class CustomError extends Error {
    constructor(
        public message: string,
        public statusCode: number = 500,
        public code?: string
    ) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class ValidationError extends CustomError {
    constructor(message: string) {
        super(message, 400, 'VALIDATION_ERROR');
    }
}

export class NotFoundError extends CustomError {
    constructor(message: string) {
        super(message, 404, 'NOT_FOUND');
    }
}

export class KafkaError extends CustomError {
    constructor(message: string) {
        super(message, 500, 'KAFKA_ERROR');
    }
}

export function handleError(error: unknown, context: string): never {
    if (error instanceof CustomError) {
        logger.error(`[${context}] ${error.code}: ${error.message}`);
        throw error;
    }

    if (error instanceof Error) {
        logger.error(`[${context}] Unexpected error: ${error.message}`, error.stack);
        throw new CustomError(error.message, 500);
    }

    logger.error(`[${context}] Unknown error:`, error);
    throw new CustomError('An unexpected error occurred', 500);
}

