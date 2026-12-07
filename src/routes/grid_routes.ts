import { Router } from 'express';
import { gridController } from '../controllers/grid_controller.js';
import { isAuth } from '../middlewares/auth_middlewares.js';
import { checkMatrix, checkFilter } from '../middlewares/grid_middlewares.js';
import { checkModifies } from '../middlewares/request_middleware.js';

export const gridsRouter = Router();

gridsRouter.post('/', isAuth, checkMatrix, gridController.create);

gridsRouter.get('/', isAuth, gridController.findAll);

gridsRouter.get('/:id/status', isAuth, gridController.checkStatus);

gridsRouter.get('/:id/history', isAuth, checkFilter, gridController.history);

gridsRouter.get('/:id/requests', isAuth, gridController.pending);

gridsRouter.get('/:id/solve', isAuth, gridController.solve);

gridsRouter.patch('/:id', isAuth, checkModifies, gridController.update);
