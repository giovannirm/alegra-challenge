const fs = require('fs');
const path = require('path');

import type { Level, LevelType } from '../contracts/type';

// Configuración de niveles y colores ANSI
export const levels: Record<LevelType, Level> = {
    error: { priority: 0, color: '\x1b[31m' }, // Rojo
    warn: { priority: 1, color: '\x1b[33m' },  // Amarillo
    info: { priority: 2, color: '\x1b[32m' },  // Verde
    debug: { priority: 3, color: '\x1b[34m' }, // Azul
};
const RESET = '\x1b[0m';

// Parámetros para rotación de archivos
const LOG_DIR = path.resolve(__dirname, '../../../../logs');
export const LOG_FILE = path.join(LOG_DIR, 'log-api.log');
const MAX_SIZE = 5 * 1024 * 1024; // 5 MiB
const MAX_FILES = 5;

/**
 * Asegura que el directorio de logs existe.
 */
export const ensureLogDir = () => {
    if (!fs.existsSync(LOG_DIR)) {
        fs.mkdirSync(LOG_DIR, { recursive: true });
    }
}

/**
 * Rota los archivos de log cuando el tamaño supere MAX_SIZE.
 */
export const rotateLogs = () => {
    if (!fs.existsSync(LOG_FILE)) return;
    const { size } = fs.statSync(LOG_FILE);
    if (size < MAX_SIZE) return;

    // Elimina el archivo más antiguo si excede MAX_FILES
    const oldest = `${LOG_FILE}.${MAX_FILES}`;
    if (fs.existsSync(oldest)) {
        fs.unlinkSync(oldest);
    }

    // Desplaza archivos: log-api.log.4 → log-api.log.5, ..., log-api.log.1 → log-api.log.2
    for (let i = MAX_FILES - 1; i >= 1; i--) {
        const src = `${LOG_FILE}.${i}`;
        if (fs.existsSync(src)) {
            fs.renameSync(src, `${LOG_FILE}.${i + 1}`);
        }
    }

    // Mueve el log actual a log-api.log.1
    fs.renameSync(LOG_FILE, `${LOG_FILE}.1`);
}

/**
 * Formatea la fecha en formato ISO con zona horaria local y rango de milisegundos.
 */
export const timestamp = (): string => {
    return new Date().toISOString();
}

/**
 * Construye el mensaje JSON que se guardará en archivo.
 */
export const buildFileEntry = (level: keyof typeof levels, message: string, meta?: any): string => {
    const entry: Record<string, any> = {
        timestamp: timestamp(),
        level,
        message,
    };

    if (meta) entry.meta = meta;

    return JSON.stringify(entry) + '\n';
}

/**
 * Formatea el mensaje para consola con color y padding de nivel.
 */
export const buildConsoleEntry = (level: keyof typeof levels, message: string): string => {
    const time = timestamp();
    const lvl = `[${level}]`.padEnd(8, ' ');
    const coloredLevel = `${levels[level].color}${lvl}${RESET}`;
    return `${time} ${coloredLevel}: ${message}`;
}