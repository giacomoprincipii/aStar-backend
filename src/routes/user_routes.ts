import { Router } from 'express';
import { userController } from '../controllers/user_controller.js';
import { validate } from '../middlewares/validate_middlewares.js';
import { isAuth, isAdmin } from '../middlewares/auth_middlewares.js';
import { loginSchema, rechargeSchema } from '../schemas/user_schemas.js';

export const usersRouter = Router();

usersRouter.post('/login', validate(loginSchema), userController.login);

usersRouter.patch(
    '/recharge',
    isAuth,
    isAdmin,
    validate(rechargeSchema),
    userController.recharge,
);
