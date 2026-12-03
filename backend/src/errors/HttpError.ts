export class HttpError extends Error {

    public readonly statusCode: number;

    constructor(
        statusCode: number,
        message: string,
        cause?: unknown
    ) {
        super(message, { cause });

        this.name = "HttpError";
        this.statusCode = statusCode;
    }
}