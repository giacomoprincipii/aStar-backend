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
        super(message, 401);
        this.name = 'TokenError';
    }
}

export class UserError extends AppError {
    constructor(message: string) {
        super(message, 403);
        this.name = 'UserError';
    }
}

export class GridError extends AppError {
    constructor(message: string) {
        super(message, 400);
        this.name = 'GridError';
    }
}

export class FilterError extends AppError {
    constructor(message: string) {
        super(message, 400);
        this.name = 'FilterError';
    }
}

export class ModifiesError extends AppError {
    constructor(message: string) {
        super(message, 400);
        this.name = 'ModifiesError';
    }
}
