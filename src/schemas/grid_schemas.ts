import * as z from 'zod';

const cellSchema = z.union(
    [z.literal(0), z.literal(1)],
    'cells must be 0 or 1',
);

const rowSchema = z
    .array(cellSchema, 'grid must be an array of arrays')
    .min(1, 'rows and columns must be at least 1');

const pointSchema = z
    .object({
        x: z
            .number('coordinates must be numbers')
            .int('coordinates must be integers')
            .min(0, 'coordinates must be non-negative'),
        y: z
            .number('coordinates must be numbers')
            .int('coordinates must be integers')
            .min(0, 'coordinates must be non-negative'),
    })
    .strict();

const modifyCoordinateSchema = z
    .number(`'x' and 'y' must be non-negative integers`)
    .int(`'x' and 'y' must be non-negative integers`)
    .min(0, `'x' and 'y' must be non-negative integers`);

const modifyItemSchema = z
    .array(
        modifyCoordinateSchema,
        `each item in 'modifies' must contain 'x' and 'y' coordinates`,
    )
    .length(2, `each item in 'modifies' must contain 'x' and 'y' coordinates`);

// check if the given matrix is formed correctly and has valid cell values
export const createSchema = z
    .object({
        matrix: z
            .array(rowSchema, 'grid must be an array of arrays')
            .min(1, 'rows and columns must be at least 1')
            .refine(
                (matrix) =>
                    matrix.every((row) => row.length === matrix[0].length),
                'all rows must have the same length',
            ),
    })
    .strict();

export const solveSchema = z
    .object({
        start: pointSchema,
        goal: pointSchema,
    })
    .strict();

export const updateSchema = z
    .object({
        modifies: z
            .array(modifyItemSchema, `'modifies' must be an array`)
            .min(1, `'modifies' must be non-empty`),
    })
    .strict();

const querySchema = (fieldName: 'after' | 'before') =>
    z
        .string()
        .refine(
            (val) => !isNaN(new Date(val).getTime()),
            `Invalid '${fieldName}' date format`,
        )
        .optional();

export const historySchema = z
    .object({
        after: querySchema('after'),
        before: querySchema('before'),
    })
    .strict()
    .refine(
        (data) =>
            !(
                data.after &&
                data.before &&
                new Date(data.after) > new Date(data.before)
            ),
        `'after' date cannot be later than 'before' date`,
    );
