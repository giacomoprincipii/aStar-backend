import * as z from 'zod';

const emailSchema = z.email('the email format is not valid');
const passwordSchema = z
    .string('password is mandatory')
    .min(8, 'password must be at least 8 characters long')
    .regex(/[a-z]/, 'password must contain at least one lowercase character')
    .regex(/[A-Z]/, 'password must contain at least one uppercase character')
    .regex(/[0-9]/, 'password must contain at least one number')
    .regex(
        /[!$%&@#]/,
        'password must contain at least one of these symbols: [! $ % & @ #]',
    );
const creditSchema = z
    .number('credit must be a number')
    .min(0, 'credit must be greater than or equal to 0');

export const loginSchema = z
    .object({
        email: emailSchema,
        password: passwordSchema,
    })
    .strict();

export const rechargeSchema = z
    .object({
        email: emailSchema,
        credit: creditSchema,
    })
    .strict();
