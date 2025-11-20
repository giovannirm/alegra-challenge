import type { IncomingMessage, ServerResponse } from "http";

export type Request = IncomingMessage & {
    body?: any,
    cookies?: any,
    params?: any,
};

export type Response = ServerResponse & {
    locals?: {
        responseData?: {
            code: number,
            status: string,
            data?: any,
        },
    };
};

export type RouteHandler = (
    req: Request,
    res: Response,
) => void;

export type NextFn = () => void;
export type MiddlewareFn = (
    req: Request,
    res: Response,
    next: () => void
) => void | Promise<void>;

export type MountedRouter = {
    prefix: string,
    router: IHttpRouter,
    middlewares?: MiddlewareFn[],
};

export interface IHttpRouter {
    match(
        method: string,
        pathname: string,
    ): {
        handler: RouteHandler,
        params: Record<string, string>
    } | null;
}

export type CorsOptions = {
    origin: string,
    methods: string,
    headers: string,
    credentials: boolean,
};

export type AppServerOptions = {
    apiVersion: string,
    backendUrl: string,
    corsOptions: CorsOptions,
    defaultPort: number,
    messageApi: string,
}
