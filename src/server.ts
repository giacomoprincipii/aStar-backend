import express, { type Request, type Response } from 'express';
import { PORT } from './config/env.js';

const app = express();

app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        message: 'AStar-backend API'
    });
});

app.listen(PORT, () => {
    console.log(`server listening on port ${PORT}`);
});
