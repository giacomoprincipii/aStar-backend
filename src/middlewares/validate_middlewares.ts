import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';

type RequestSource = 'body' | 'query';

export const validate =
    (schema: ZodType, source: RequestSource = 'body') =>
    (req: Request, _res: Response, next: NextFunction) => {
        try {
            schema.parse(req[source]);
            next();
        } catch (err) {
            next(err);
        }
    };
