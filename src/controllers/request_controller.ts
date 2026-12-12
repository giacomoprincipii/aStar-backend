import {
    workflowService,
    type WorkflowService,
} from '../services/workflow_service.js';
import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';

class RequestController {
    private static instance: RequestController | null = null;
    private workflowService: WorkflowService;

    private constructor() {
        this.workflowService = workflowService;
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
            const result = await this.workflowService.approveReq(
                Number(req.params.id),
                req.body.approve,
                req.userId!,
            );
            res.status(StatusCodes.OK).json(result);
        } catch (err) {
            next(err);
        }
    };
}

export const requestController = RequestController.getInstance();
