import type { ILogger } from './contracts/interface';
import type { LevelType } from './contracts/type';

const fs = require('fs');
const { LEVEL_TYPE } = require('./contracts/enum');
const { buildConsoleEntry, buildFileEntry, ensureLogDir, levels, LOG_FILE, rotateLogs } = require('./helper');

/**
 * Logger que soporta niveles: error, warn, info, debug,
 * escribe en consola con colores ANSI y en archivo con rotación.
 */
class Logger implements ILogger {
    currentLevel: LevelType;

    constructor(level: LevelType = LEVEL_TYPE.DEBUG) {
        this.currentLevel = level;
        ensureLogDir();
    }

    private shouldLog(level: LevelType): boolean {
        return levels[level].priority <= levels[this.currentLevel].priority;
    }

    private writeToFile(entry: string): void {
        rotateLogs();
        fs.appendFileSync(LOG_FILE, entry, { encoding: 'utf8' });
    }

    private log(level: LevelType, msg: string, err?: unknown): void {
        if (!this.shouldLog(level)) return;

        // Construir mensaje y meta para muestra en consola y archivo
        let text = msg;
        let meta: { stack?: string } | undefined;

        if (err) {
            if (err instanceof Error) {
                text += ` - ${err.stack ?? err.message}`;
                meta = { stack: err.stack };
            } else {
                // Si err no es Error, lo convertimos a cadena
                const serialized = typeof err === 'string' ? err : String(err);
                text += ` - ${serialized}`;
                // No hay stack que agregar, así que `meta` queda undefined
            }
        }

        // Consola
        const consoleEntry = buildConsoleEntry(level, text);
        if (level === LEVEL_TYPE.ERROR) {
            console.error(consoleEntry);
        } else if (level === LEVEL_TYPE.WARN) {
            console.warn(consoleEntry);
        } else if (level === LEVEL_TYPE.INFO) {
            console.info(consoleEntry);
        } else {
            console.debug(consoleEntry);
        }

        // Archivo
        const fileEntry = buildFileEntry(level, msg, meta);
        this.writeToFile(fileEntry);
    }

    error(message: string, err?: unknown): void {
        this.log(LEVEL_TYPE.ERROR, message, err);
    }

    warn(message: string): void {
        this.log(LEVEL_TYPE.WARN, message);
    }

    info(message: string): void {
        this.log(LEVEL_TYPE.INFO, message);
    }

    debug(message: string): void {
        this.log(LEVEL_TYPE.DEBUG, message);
    }
}

export const logger = new Logger(LEVEL_TYPE.DEBUG);