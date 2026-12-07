import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors/custom_errors.js';

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: `${err.name}: ` + err.message,
        });
    }

    if (err instanceof ZodError) {
        return res.status(400).json({
            error: `${err.name}: ` + err.issues[0]?.message,
        });
    }

    if (
        err instanceof jwt.JsonWebTokenError ||
        err instanceof jwt.TokenExpiredError
    ) {
        return res.status(401).json({
            error: `${err.name}: ` + err.message,
        });
    }

    return res.status(500).json({
        error: 'internal server error.',
    });
};
