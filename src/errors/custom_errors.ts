import { StatusCodes } from 'http-status-codes';

export class AppError extends Error {
    public readonly statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
    }
}

export class TokenError extends AppError {
    constructor(message: string) {
        super(message, StatusCodes.UNAUTHORIZED);
        this.name = 'TokenError';
    }
}

export class UserError extends AppError {
    constructor(message: string) {
        super(message, StatusCodes.FORBIDDEN);
        this.name = 'UserError';
    }
}
