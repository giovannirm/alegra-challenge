import type { IHttpRouter, RouteHandler } from "./contracts";

export class Router implements IHttpRouter {
    private routes: {
        [method: string]: { [routePattern: string]: RouteHandler };
    } = {};

    public add(method: string, route: string, handler: RouteHandler) {
        method = method.toUpperCase();
        if (!this.routes[method]) {
            this.routes[method] = {};
        }
        this.routes[method][route] = handler;
    }

    public match(
        method: string,
        pathname: string
    ): { handler: RouteHandler; params: Record<string, string> } | null {
        method = method.toUpperCase();
        const mapForMethod = this.routes[method];
        if (!mapForMethod) return null;

        const pathSegments = pathname.split("/").filter((s) => s !== "");

        for (const routePattern of Object.keys(mapForMethod)) {
            const routeSegments = routePattern.split("/").filter((s) => s !== "");
            if (routeSegments.length !== pathSegments.length) continue;

            const params: Record<string, string> = {};
            let isMatch = true;

            for (let i = 0; i < routeSegments.length; i++) {
                const rSeg = routeSegments[i];
                const pSeg = pathSegments[i];
                if (rSeg.startsWith(":")) {
                    params[rSeg.slice(1)] = decodeURIComponent(pSeg);
                } else if (rSeg === pSeg) {
                    // coincidencia literal
                } else {
                    isMatch = false;
                    break;
                }
            }

            if (isMatch) {
                return { handler: mapForMethod[routePattern], params };
            }
        }

        return null;
    }
}
