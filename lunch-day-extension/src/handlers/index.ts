import type { CorsOptions, NextFn, Request, Response } from "../server/router/contracts";

const { createGzip } = require('zlib');
const { logger } = require('../logger');
const { HTTP_CODE, HTTP_METHOD, HTTP_STATUS } = require('../config/enums/http');
const { NUM } = require('../config/enums/number');

export const notFoundHandler = (_req: Request, res: Response) => {
    logger.error('Route Not Found');
    res.writeHead(HTTP_CODE.NOT_FOUND, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
        JSON.stringify({
            code: HTTP_CODE.NOT_FOUND,
            status: HTTP_STATUS.ERROR,
            message: "Route Not Found"
        })
    );
}

export const badRequestHandler = (_req: Request, res: Response, err: any) => {
    res.writeHead(HTTP_CODE.BAD_REQUEST, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
        JSON.stringify({
            code: HTTP_CODE.BAD_REQUEST,
            status: HTTP_STATUS.SUCCESS,
            message: err.message || "Bad Request"
        })
    );
}

export const successHandler = (_req: Request, res: Response, next: NextFn) => {
    const response = res.locals?.responseData;
    if (response) {
        const { code, status, data, message } = response;
        res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({
            status: status,
            ...(data !== undefined && { data }),
            ...(message && { message }),
        }));
        return;
    } else next();
}

export const errorHandler = (err: any, _req: Request, res: Response) => {
    logger.error(`Internal Server Error ${err}`);
    res.writeHead(HTTP_CODE.INTERNAL_SERVER_ERROR, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
        JSON.stringify({
            code: HTTP_CODE.INTERNAL_SERVER_ERROR,
            status: HTTP_STATUS.ERROR,
            message: "Internal Server Error"
        })
    );
}

export const responseHandler = ({ data, code, status, message, res }: {
    data?: any,
    code: number,
    status: string,
    message?: string,
    res: Response,
}) => {
    if (!res.locals) {
        res.locals = {};
    }

    res.locals.responseData = {
        code,
        status,
        data,
        ...(message && { message }),
    };
}

export const logRequestHandler = (
    req: Request,
    _res: Response,
    next: NextFn
) => {
    const protocol = (req.socket as any).encrypted ? "https" : "http";
    const host = req.headers.host || "unknown-host";
    const fullUrl = `${protocol}://${host}${req.url}`;
    logger.info(`HTTP ${req.method} Request on ${fullUrl}`);
    next();
}

export const corsHandler = (corsOptions: CorsOptions) => {
    return (req: Request, res: Response, next: NextFn) => {
        const { origin, methods, headers, credentials } = corsOptions;

        // 1) Fijamos los encabezados CORS en la respuesta
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Methods", methods);
        res.setHeader("Access-Control-Allow-Headers", headers);
        res.setHeader("Access-Control-Allow-Credentials", String(credentials));

        // 2) Si es petición pre‐vuelo (OPTIONS), devolvemos 204 y terminamos
        if (req.method?.toUpperCase() === HTTP_METHOD.OPTIONS) {
            res.writeHead(HTTP_CODE.NO_CONTENT);
            return res.end();
        }

        // 3) En cualquier otro caso, pasamos al siguiente middleware/handler
        next();
    }
}

export const helmetHandler = (
    _req: Request,
    res: Response,
    next: NextFn
) => {
    // Algunos de los headers que helmet pone por defecto:
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
    res.setHeader("X-Download-Options", "noopen");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
};

export const compressionHandler = (
    req: Request,
    res: Response,
    next: NextFn
) => {
    const acceptEncoding = req.headers["accept-encoding"] || "";
    if (!acceptEncoding.toString().includes("gzip")) {
        // Si el cliente no acepta gzip, seguimos sin compresión
        return next();
    }

    // Guardamos referencias a los métodos originales
    const _writeHead = res.writeHead;
    const _end = res.end;

    // 1) Creamos el stream de gzip
    const gzipStream = createGzip();

    // 2) "Pipeamos" gzipStream → res, pero sin llamar a res.end automáticamente:
    //    para eso usamos { end: false } y luego cerramos res manualmente.
    gzipStream.pipe((res as unknown) as NodeJS.WritableStream, { end: false });

    let headersSent = false;

    // 3) Sobrescribimos res.writeHead para añadir "Content-Encoding: gzip"
    res.writeHead = function (
        this: Response,
        statusCode: number,
        headers?: Record<string, string>
    ) {
        if (!headersSent) {
            this.setHeader("Content-Encoding", "gzip");
            headersSent = true;
        }
        return _writeHead.call(this, statusCode, headers);
    } as typeof res.writeHead;

    // 4) Sobrescribimos res.end para que en lugar de cerrar inmediatamente el response,
    //    escriba en gzipStream y, al terminar gzipStream, invoque al res.end original.
    res.end = function (
        this: Response,
        chunk?: any,
        encoding?: BufferEncoding | ((err?: Error) => void),
        cb?: (err?: Error) => void
    ) {
        if (chunk) {
            // Convertimos a Buffer si fuera necesario
            const bufferChunk = Buffer.isBuffer(chunk)
                ? chunk
                : Buffer.from(
                    chunk,
                    typeof encoding === "string" ? encoding : undefined
                );
            gzipStream.write(bufferChunk);
        }
        // Señalamos que ya no habrá más datos para comprimir
        gzipStream.end();

        // Cuando gzipStream termina, cerramos la respuesta (llamamos al original _end)
        gzipStream.on("end", () => {
            _end.call(this, null as any, encoding as any, cb as any);
        });
        return;
    } as typeof res.end;

    next();
};

export const jsonParserHandler = async (
    req: Request,
    _res: Response,
    next: NextFn
) => {
    const method = (req.method || "").toUpperCase();
    const ct = req.headers["content-type"] || "";

    if (
        ([HTTP_METHOD.POST, HTTP_METHOD.PUT].includes(method)) &&
        (ct.includes("application/json") || ct.includes("application/x-www-form-urlencoded"))
    ) {
        let bodyStr = "";
        return new Promise<void>((resolve, reject) => {
            req.on("data", (chunk) => {
                bodyStr += chunk;
                if (bodyStr.length > 1e7) {
                    req.socket.destroy();
                    return reject(new Error("Payload demasiado grande"));
                }
            });
            req.on("end", () => {
                try {
                    if (ct.includes("application/json")) {
                        req.body = JSON.parse(bodyStr);
                    } else {
                        const params = new URLSearchParams(bodyStr);
                        req.body = Object.fromEntries(params.entries());
                    }
                    resolve();
                } catch (err) {
                    reject(err);
                }
            });
        })
            .then(() => next())
            .catch((_err) => next()); // dejamos que el handler de ruta o badRequestHandler lo reciba
    } else {
        req.body = undefined;
        return next();
    }
};

export const cookieParserHandler = (
    req: Request,
    _res: Response,
    next: NextFn
) => {
    const header = req.headers["cookie"] || "";
    const cookies: Record<string, string> = {};
    header
        .split(";")
        .map((c) => c.trim())
        .forEach((pair) => {
            const [k, v] = pair.split("=");
            if (k && v) cookies[k] = decodeURIComponent(v);
        });
    req.cookies = cookies;
    next();
};

export const rootHandler = (messageApi: string) => {
    logger.debug(`messageApi ${messageApi}`)
    return (_req: Request, res: Response, _next: NextFn) => {
        res.writeHead(HTTP_CODE.OK, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ message: messageApi }));
    };
};