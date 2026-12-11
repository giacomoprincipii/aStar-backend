import * as z from 'zod';
import type { Request, Response, NextFunction } from 'express';

const emailSchema = z.email('the email format is not valid');
const passwordSchema = z
    .string('password is mandatory')
    .min(8, 'password must be at least long 8 characters')
    .regex(/[a-z]/, 'password must contain at least one lowercase character')
    .regex(/[A-Z]/, 'password must contain at least one uppercase character')
    .regex(/[0-9]/, 'password must contain at least one number')
    .regex(
        /[!$%&@#]/,
        'password must contain at least one of this simbols: [! $ % & @ #]',
    );
const creditSchema = z.number('credit must be grather than zero').min(0);

export const isEmail = (req: Request, res: Response, next: NextFunction) => {
    const email = req.body.email;

    try {
        emailSchema.parse(email);
        next();
    } catch (err) {
        next(err);
    }
};

export const isPassword = (req: Request, res: Response, next: NextFunction) => {
    const password = req.body.password;

    try {
        passwordSchema.parse(password);
        next();
    } catch (err) {
        next(err);
    }
};

export const isCredit = (req: Request, res: Response, next: NextFunction) => {
    const credit = req.body.credit;

    try {
        creditSchema.parse(credit);
        next();
    } catch (err) {
        next(err);
    }
};
