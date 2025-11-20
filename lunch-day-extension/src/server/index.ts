import type {
    AppServerOptions,
    CorsOptions,
    IHttpRouter,
    MiddlewareFn,
    MountedRouter,
    Request,
    Response
} from './router/contracts';

const http = require('http');
const { parse: parseUrl } = require('url');
const { HTTP_METHOD } = require('../config/enums/http');
const { NUM } = require('../config/enums/number');
const {
    compressionHandler,
    cookieParserHandler,
    corsHandler,
    errorHandler,
    helmetHandler,
    jsonParserHandler,
    logRequestHandler,
    notFoundHandler,
    rootHandler,
    successHandler
} = require('../handlers');
const { logger } = require('../logger');

/**
 * Clase que encapsula la creación y ruteo de un servidor Node.js puro.
 */
export class AppServer {
    private mountedRouters: MountedRouter[] = [];
    private globalMiddlewares: MiddlewareFn[] = [];

    private readonly apiVersion: string;
    private readonly backendUrl: string;
    private readonly corsOptions: CorsOptions;
    private readonly defaultPort: number;
    private readonly messageApi: string

    constructor(options: AppServerOptions) {
        this.apiVersion = options.apiVersion;
        this.backendUrl = options.backendUrl;
        this.corsOptions = options.corsOptions;
        this.defaultPort = options.defaultPort;
        this.messageApi = options.messageApi;

        this.globalMiddlewares.push(logRequestHandler);
        this.globalMiddlewares.push(helmetHandler);
        this.globalMiddlewares.push(corsHandler(this.corsOptions));
        this.globalMiddlewares.push(compressionHandler);
        this.globalMiddlewares.push(jsonParserHandler);
        this.globalMiddlewares.push(cookieParserHandler);

        this.globalMiddlewares.push((req, res, next) => {
            const parsedUrl = parseUrl(req.url || "", true);
            const pathname = parsedUrl.pathname || "/";
            const method = (req.method || "").toUpperCase();
            if (method === HTTP_METHOD.GET && pathname === `/${this.apiVersion}`) {
                return rootHandler(this.messageApi)(req, res, next);
            }
            next();
        });
    }

    /**
     * Registra un sub‐router bajo un prefijo dado. Los middlewares
     * se ejecutan antes de delegar al router hijo (por ej. verifyCookieToken).
     */
    public mount(
        prefix: string,
        router: IHttpRouter,
        middlewares: MiddlewareFn[] = []
    ) {
        this.mountedRouters.push({ prefix, router, middlewares });
    }

    /**
     * Inicia el servidor HTTP
     */
    public start(): void {
        const server = http.createServer(this.requestHandler.bind(this));
        server.listen(this.defaultPort, () => {
            logger.info(`When it's ${new Date().toLocaleString()} we are getting ready`);
            logger.info(`Listening on ${this.backendUrl}:${this.defaultPort}/${this.apiVersion}`);
            logger.info(`=============================================`);
            logger.debug(`Server is running on port [${this.defaultPort}]`);
            logger.debug(`CORS: ${JSON.stringify(this.corsOptions, null, NUM.TWO)}`);
            logger.info(`=============================================`);
        });
    }

    /** Handler principal que ejecuta middlewares globales antes de despachar a rutas */
    private async requestHandler(req: Request, res: Response) {
        // 1) Ejecutar middlewares globales
        let idxGlobal = 0;
        const runGlobal = async () => {
            if (idxGlobal >= this.globalMiddlewares.length) {
                return this.dispatchToRouters(req, res);
            }
            try {
                const maybePromise = this.globalMiddlewares[idxGlobal++](req, res, runGlobal);
                if (maybePromise && typeof maybePromise.then === 'function') {
                    await maybePromise;
                }
            } catch (err) {
                return errorHandler(err, req, res);
            }
        };
        await runGlobal();
    }

    /**
   *  Lógica de “mountedRouters”: para cada { prefix, router, middlewaresLocales },
   *  verifica si fullPathname usa ese prefix. Si coincide, ejecuta middlewaresLocales
   *  y luego hace router.match() sobre el “subPath”.
   */
    private dispatchToRouters(req: Request, res: Response) {
        const parsedUrl = parseUrl(req.url || "", true);
        const fullPathname = parsedUrl.pathname || "/";
        const method = (req.method || HTTP_METHOD.GET).toUpperCase();

        // ---------- parseBody ya quedó en jsonParserHandler, así que aquí no lo volvemos a parsear ----------

        for (const m of this.mountedRouters) {
            // 1) Chequear si el pathname empieza con el prefijo
            if (!fullPathname.startsWith(m.prefix)) continue;

            // 2) Extraer subPath (parte posterior al prefijo)
            let subPath = fullPathname.slice(m.prefix.length);
            if (subPath === "") subPath = "/";
            else if (!subPath.startsWith("/")) subPath = "/" + subPath;
            // 3) Ejecutar middlewares locales de este mountedRouter (p. ej. verifyCookieToken)
            let idxLocal = 0;
            const runLocal = () => {
                if (!m.middlewares || idxLocal >= m.middlewares.length) {
                    // 4) Hacer match con el router hijo
                    const matchResult = m.router.match(method, subPath);
                    if (matchResult) {
                        const { handler, params } = matchResult;
                        req.params = params;
                        try {
                            handler(req, res);
                            return successHandler(req, res, () => { });
                        } catch (err) {
                            return errorHandler(err, req, res);
                        }
                    }
                    // 5) Si no encontró ninguna ruta en el sub‐router → 404 local
                    return notFoundHandler(req, res);
                }
                // Si aún quedan middlewares locales, los ejecutamos
                try {
                    m.middlewares[idxLocal++](req, res, runLocal);
                } catch (err) {
                    return errorHandler(err, req, res);
                }
            };

            // Arrancamos la cadena local
            return runLocal();
        }
    }
}