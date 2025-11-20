import type { CorsOptions } from 'lunch-day-extension';

const { NUM } = require('lunch-day-extension');

export const DEFAULT_PORT = parseInt(process.env.PORT || NUM.THREE_THOUSAND_SIXTY.toString(), 10);
export const BACKEND_URL = process.env.BACKEND_URL || "http://localhost"
export const API_VERSION = process.env.API_VERSION || "v1/api"
export const CORS_OPTIONS: CorsOptions = {
    origin: process.env.FRONTEND_URL || "http://localhost:4500",
    methods: "GET, HEAD, PUT, PATCH, POST, DELETE",
    headers: "Origin, X-Requested-With, Content-Type, Accept, Authorization",
    credentials: true,
};
export const MESSAGE_API = "KITCHEN SERVICE";
export const KAFKA_BROKER = process.env.KAFKA_BROKER || "localhost:9092";
export const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || "alegra-client";
export const GROUP_CONSUMER_ID = process.env.GROUP_CONSUMER_ID || "kitchen-consumer";