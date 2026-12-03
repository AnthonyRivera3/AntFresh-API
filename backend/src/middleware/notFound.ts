import type {
    Request,
    Response,
    NextFunction
} from "express";

import { HttpError } from "../errors/HttpError.js";

export function notFound(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    next(
        new HttpError(
            404,
            "Requested endpoint does not exist"
        )
    );
}