import { Router } from 'express';
import { requestController } from '../controllers/request_controller.js';
import { isAuth } from '../middlewares/auth_middlewares.js';

export const requestsRouter = Router();

requestsRouter.patch('/:id/approve', isAuth, requestController.approve);
