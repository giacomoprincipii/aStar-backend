import 'express';
import { stat } from './enums.js';

declare global {
    namespace Express {
        interface Request {
            userId?: string;
            isAdmin?: boolean;
        }
    }
}

declare module 'jsonwebtoken' {
    export interface JwtPayload {
        id: string;
        isAdmin: boolean;
    }
}

export interface Filter {
    before: Date | null;
    after: Date | null;
    status: stat;
}

export interface Points {
    start: {
        x: number;
        y: number;
    };
    goal: {
        x: number;
        y: number;
    };
}
