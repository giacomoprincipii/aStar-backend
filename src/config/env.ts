import 'dotenv/config';
import process from 'node:process';

export const PORT = Number(process.env.PORT) || 3000;