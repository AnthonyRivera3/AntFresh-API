import type {
    Request,
    Response,
    NextFunction
} from "express";

import { HttpError } from "../errors/HttpError.js";

export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {

    if (res.headersSent) {
        next(error);
        return;
    }

    // Handle our custom HTTP errors
    if (error instanceof HttpError) {

        if (error.statusCode >= 500) {
            console.error(
                `[SERVER ERROR] ${req.method} ${req.path}: ${error.message}`
            );
        }

        res.status(error.statusCode).json({
            error: error.message
        });

        return;
    }

    // Handle errors from the JSON body parser
    if (
        typeof error === "object" &&
        error !== null &&
        "type" in error
    ) {

        if (error.type === "entity.parse.failed") {
            res.status(400).json({
                error: "Invalid JSON request body"
            });
            return;
        }

        if (error.type === "entity.too.large") {
            res.status(413).json({
                error: "Request body is too large"
            });
            return;
        }

        if (
            error.type === "encoding.unsupported" ||
            error.type === "charset.unsupported"
        ) {
            res.status(415).json({
                error: "Unsupported request body encoding"
            });
            return;
        }
    }

    // Handle other client-side HTTP errors
    if (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number" &&
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status < 500
    ) {
        res.status(error.status).json({
            error: "Invalid HTTP request"
        });
        return;
    }

    // Handle unexpected errors
    console.error(
        `[SERVER ERROR] ${req.method} ${req.path}`,
        error instanceof Error
            ? error.message
            : "Unexpected error"
    );

    res.status(500).json({
        error: "Internal server error"
    });
}