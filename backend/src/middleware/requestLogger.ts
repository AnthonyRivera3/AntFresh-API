import type {
    Request,
    Response,
    NextFunction
} from "express";

export function requestLogger(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    const startTime = Date.now();

    const method = req.method;
    const path = req.path;

    res.once("finish", () => {

        const duration = Date.now() - startTime;

        const timestamp = new Date().toISOString();

        console.log(
            `[${timestamp}] ${method} ${path} ${res.statusCode} - ${duration}ms`
        );
    });

    next();
}