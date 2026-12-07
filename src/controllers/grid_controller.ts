import { gridService, type GridService } from '../services/grid_service.js';
import type { Request, Response, NextFunction } from 'express';

class GridController {
    private static instance: GridController | null = null;
    private gridService: GridService;

    private constructor() {
        this.gridService = gridService;
    }

    public static getInstance() {
        if (!GridController.instance) {
            GridController.instance = new GridController();
        }
        return GridController.instance;
    }

    public create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const grid = await this.gridService.create(
                req.userId!,
                req.body.matrix,
            );
            res.status(201).json(grid);
        } catch (err) {
            next(err);
        }
    };

    public findAll = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const grids = await this.gridService.findAll();
            res.status(200).json(grids);
        } catch (err) {
            next(err);
        }
    };

    public checkStatus = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const status = await this.gridService.checkStatus(req.params.id);
            res.status(200).json({
                message: status,
            });
        } catch (err) {
            next(err);
        }
    };

    public history = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const history = await this.gridService.history(
                req.params.id,
                req.body.filter,
            );
            res.status(200).json(history);
        } catch (err) {
            next(err);
        }
    };

    public pending = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const pending = await this.gridService.pending(req.params.id);
            res.status(200).json(pending);
        } catch (err) {
            next(err);
        }
    };

    public solve = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const path = await this.gridService.solve(
                req.params.id,
                req.body,
                req.userId!,
            );
            res.status(200).json(path);
        } catch (err) {
            next(err);
        }
    };

    public update = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const result = await this.gridService.newRequest(
                req.body.modifies,
                req.params.id,
                req.userId!,
            );

            const statusCode = result.immediate ? 200 : 201;
            res.send(statusCode).json(result.message);
        } catch (err) {
            next(err);
        }
    };
}

export const gridController = GridController.getInstance();
