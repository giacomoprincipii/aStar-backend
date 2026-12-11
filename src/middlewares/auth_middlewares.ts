import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { PUBLIC_KEY } from '../config/env.js';
import { TokenError, UserError } from '../errors/custom_errors.js';

// check if the jwt is present in the header, then verify the token
export const isAuth = (req: Request, res: Response, next: NextFunction) => {
    const rawToken = req.headers.authorization;
    if (!rawToken) {
        return next(new TokenError(`there isn't the token`));
    }

    const splittedRawToken = rawToken.split(' ');
    if (splittedRawToken.length !== 2) {
        return next(new TokenError(`the token has more than 2 parts`));
    }

    if (splittedRawToken[0] !== 'Bearer') {
        return next(new TokenError(`the token don't have 'Bearer' at start`));
    }

    try {
        const decodedToken = jwt.verify(
            splittedRawToken[1],
            PUBLIC_KEY,
        ) as jwt.JwtPayload;

        req.userId = decodedToken.id!;
        req.isAdmin = decodedToken.isAdmin!;
        next();
    } catch (err) {
        next(err);
    }
};

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAdmin === true) {
        next();
    } else next(new UserError(`the user isn't an Admin`));
};
