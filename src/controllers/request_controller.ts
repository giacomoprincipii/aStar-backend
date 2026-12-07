import {
    requestService,
    type RequestService,
} from '../services/request_service.js';
import type { Request, Response, NextFunction } from 'express';

class RequestController {
    private static instance: RequestController | null = null;
    private requestService: RequestService;

    private constructor() {
        this.requestService = requestService;
    }

    public static getInstance() {
        if (!RequestController.instance) {
            RequestController.instance = new RequestController();
        }
        return RequestController.instance;
    }

    public approve = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const result = await this.requestService.isCreator(
                Number(req.params.id),
                req.body.approve,
                req.userId!,
            );
            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    };
}

export const requestController = RequestController.getInstance();
