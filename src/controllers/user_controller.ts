import { userService, type UserService } from '../services/user_service.js';
import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';

class UserController {
    private static instance: UserController | null = null;
    private userService: UserService;

    private constructor() {
        this.userService = userService;
    }

    public static getInstance() {
        if (!UserController.instance) {
            UserController.instance = new UserController();
        }
        return UserController.instance;
    }

    public login = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userToken = await this.userService.genJwsToken(
                req.body.email,
                req.body.password,
            );
            res.status(StatusCodes.OK).json(userToken);
        } catch (err) {
            next(err);
        }
    };

    public recharge = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            await this.userService.recharge(req.body.email, req.body.credit);
            res.status(StatusCodes.OK).json({
                message: 'credits added.',
            });
        } catch (err) {
            next(err);
        }
    };
}

export const userController = UserController.getInstance();
