import type { CorsOptions } from 'lunch-day-extension';

const { NUM } = require('lunch-day-extension');

export const PORT = process.env.PORT ? parseInt(process.env.PORT, NUM.TEN) : 3050;
export const KAFKA_BROKER = process.env.KAFKA_BROKER || 'localhost:9092';
export const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || 'orchestrator-service';
export const API_VERSION = process.env.API_VERSION || 'v1/api';
export const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost';
export const MESSAGE_API = process.env.MESSAGE_API || 'Orchestrator Service API';

export const CORS_OPTIONS: CorsOptions = {
    origin: '*',
    methods: 'GET, POST, PUT, DELETE, OPTIONS',
    headers: 'Content-Type, Authorization',
    credentials: true,
};

