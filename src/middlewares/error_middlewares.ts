import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/custom_errors.js';
import { StatusCodes } from 'http-status-codes';

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: `${err.name}: ${err.message}`,
        });
    }

    if (err instanceof ZodError) {
        return res.status(StatusCodes.BAD_REQUEST).json({
            error: `${err.name}: ${err.issues[0]?.message}`,
        });
    }

    if (
        err instanceof jwt.JsonWebTokenError ||
        err instanceof jwt.TokenExpiredError
    ) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
            error: `${err.name}: ${err.message}`,
        });
    }

    if (err instanceof SyntaxError) {
        return res.status(StatusCodes.BAD_REQUEST).json({
            error: 'Invalid JSON payload',
        });
    }

    console.error(`${err.name}: ${err.message}`);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        error: 'internal server error',
    });
};
