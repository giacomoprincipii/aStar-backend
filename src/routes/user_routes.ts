import { Router } from 'express';
import { userController } from '../controllers/user_controller.js';
import {
    isEmail,
    isPassword,
    isCredit,
} from '../middlewares/user_middlewares.js';
import { isAuth, isAdmin } from '../middlewares/auth_middlewares.js';

export const usersRouter = Router();

usersRouter.post('/login', isEmail, isPassword, userController.login);

usersRouter.patch(
    '/recharge',
    isAuth,
    isAdmin,
    isEmail,
    isCredit,
    userController.recharge,
);
