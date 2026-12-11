import type { Request, Response, NextFunction } from 'express';
import { ModifiesError } from '../errors/custom_errors.js';

// check if the given modifies are properly formed and have valid element values
export const checkModifies = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const modifies = req.body.modifies;

    if (!Array.isArray(modifies)) {
        return next(new ModifiesError('modifies must be an array'));
    }

    if (modifies.length === 0) {
        return next(new ModifiesError('modifies must be non-empty'));
    }

    for (let i = 0; i < modifies.length; i++) {
        const modify = modifies[i];

        if (!Array.isArray(modify)) {
            return next(new ModifiesError('modifies must be an array'));
        }

        if (modify.length !== 2) {
            return next(
                new ModifiesError(
                    `each modify must contain 'x' and 'y' position`,
                ),
            );
        }

        if (
            !Number.isInteger(modify[0]) ||
            modify[0] < 0 ||
            !Number.isInteger(modify[1]) ||
            modify[1] < 0
        ) {
            return next(
                new ModifiesError(`'x' and 'y' must be non-negative integers`),
            );
        }
    }
    next();
};
