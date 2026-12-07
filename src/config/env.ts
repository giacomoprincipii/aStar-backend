import 'dotenv/config';
import process from 'node:process';

export const PORT = Number(process.env.PORT) || 3000;

export const POSTGRES_DB = process.env.POSTGRES_DB || 'astar';
export const POSTGRES_PORT = Number(process.env.POSTGRES_PORT) || 5432;
export const POSTGRES_USER = process.env.POSTGRES_USER || 'postgres';
export const POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD || 'postgres';

if (!process.env.PRIVATE_KEY || !process.env.PUBLIC_KEY) {
    throw new Error('PRIVATE_KEY or PUBLIC_KEY missing on .env file.');
}

export const PRIVATE_KEY = process.env.PRIVATE_KEY;
export const PUBLIC_KEY = process.env.PUBLIC_KEY;
