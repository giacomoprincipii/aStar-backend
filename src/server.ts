import express, { type Request, type Response } from 'express';
import './models/associations.js'; 
import { PORT } from './config/env.js';
import { usersRouter } from './routes/user_routes.js';
import { gridsRouter } from './routes/grid_routes.js';
import { requestsRouter } from './routes/request_routes.js';
import { errorHandler } from './middlewares/error_middlewares.js';

const app = express();

app.use(express.json());
app.use('/grids', gridsRouter);
app.use('/users', usersRouter);
app.use('/requests', requestsRouter);

app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        message: 'AStar-backend API',
    });
});

app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
        message: 'server is healthy.',
    });
});

app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`server listening on port ${PORT}`);
});
