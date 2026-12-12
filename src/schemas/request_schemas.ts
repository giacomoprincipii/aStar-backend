import * as z from 'zod';

export const approveSchema = z
    .object({
        approve: z.boolean(`'approve' must be a boolean`),
    })
    .strict();
