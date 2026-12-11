import type { Request, Response, NextFunction } from 'express';
import type { Filter } from '../types/types.js';
import { GridError, FilterError } from '../errors/custom_errors.js';
import { stat } from '../types/enums.js';

// check if the given matrix is formed correctly and has valid cell values
export const checkMatrix = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const matrix = req.body.matrix;
    if (!Array.isArray(matrix) || !Array.isArray(matrix[0])) {
        return next(new GridError('grid must be an array of array'));
    }
    if (matrix.length === 0 || matrix[0].length === 0) {
        return next(new GridError('row and columns must be at least one'));
    }

    const numberOfColumns = matrix[0].length;

    for (let i = 0; i <= matrix.length - 1; i++) {
        if (!Array.isArray(matrix[i])) {
            return next(new GridError('grid must be an array of array'));
        }
        if (matrix[i].length !== numberOfColumns) {
            return next(new GridError('all the row must be the same length'));
        }

        for (let j = 0; j <= matrix[i].length - 1; j++) {
            if (matrix[i][j] !== 0 && matrix[i][j] !== 1) {
                return next(new GridError('all the cell must be 1 or 0'));
            }
        }
    }
    next();
};

// check if the given filter is formed correctly and has valid parameter values
export const checkFilter = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const { status, after, before } = req.body;

    if (status === undefined) {
        return next(new FilterError(`missing 'status' field`));
    }

    if (status !== stat.approved && status !== stat.rejected) {
        return next(new FilterError(`missing 'status' field`));
    }

    if (after === undefined) {
        return next(
            new FilterError(
                `missing 'after' field. Insert null if you don't want use it`,
            ),
        );
    }

    if (before === undefined) {
        return next(
            new FilterError(
                `missing 'before' field. Insert null if you don't want use it`,
            ),
        );
    }

    let parsedAfter: Date | null = null;
    let parsedBefore: Date | null = null;

    if (after !== null) {
        if (typeof after !== 'string') {
            return next(
                new FilterError(`'after' must be a date string or null`),
            );
        }
        parsedAfter = new Date(after);
        if (isNaN(parsedAfter.getTime())) {
            return next(new FilterError(`invalid 'after' date format`));
        }
    }

    if (before !== null) {
        if (typeof before !== 'string') {
            return next(
                new FilterError(`'after' must be a date string or null`),
            );
        }
        parsedBefore = new Date(before);
        if (isNaN(parsedBefore.getTime())) {
            return next(new FilterError(`invalid 'before' date format`));
        }
    }

    if (parsedAfter && parsedBefore && parsedAfter > parsedBefore) {
        return next(
            new FilterError(`'after' date cannot be later than 'before' date`),
        );
    }

    req.body = {
        after: parsedAfter,
        before: parsedBefore,
        status,
    } satisfies Filter;

    next();
};
