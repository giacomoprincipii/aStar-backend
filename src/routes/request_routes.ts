import { Router } from 'express';
import { requestController } from '../controllers/request_controller.js';
import { isAuth } from '../middlewares/auth_middlewares.js';
import { validate } from '../middlewares/validate_middlewares.js';
import { approveSchema } from '../schemas/request_schemas.js';

export const requestsRouter = Router();

requestsRouter.patch(
    '/:id/approve',
    isAuth,
    validate(approveSchema),
    requestController.approve,
);
