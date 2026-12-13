import {
    gridRepository,
    type GridRepository,
} from '../repositories/grid_repository.js';
import { userService, type UserService } from './user_service.js';
import { requestService, type RequestService } from './request_service.js';
import type { Filter } from '../types/types.js';
import { AppError } from '../errors/custom_errors.js';
import type { Points } from '../types/types.js';
import { AStarFinder } from 'astar-typescript';
import type { Grid } from '../models/Grid.js';
import type { Request } from '../models/Request.js';
import {
    calculateCreationCost,
    calculateUpdateCost,
} from '../utils/pricing.js';
import { StatusCodes } from 'http-status-codes';
import { db } from '../connections/db.js';
import type { Transaction } from 'sequelize';

export class GridService {
    private static instance: GridService | null = null;
    private gridRepository: GridRepository;
    private userService: UserService;
    private requestService: RequestService;

    private constructor() {
        this.gridRepository = gridRepository;
        this.userService = userService;
        this.requestService = requestService;
    }

    public static getInstance() {
        if (!GridService.instance) {
            GridService.instance = new GridService();
        }
        return GridService.instance;
    }

    // check if the user has enough credit and create the grid
    public async create(userId: string, matrix: number[][]) {
        const user = await this.userService.findById(userId);

        const cost = calculateCreationCost(matrix.length, matrix[0].length);

        await this.userService.checkCredit(user.credit, cost);

        return await db.transaction(async (t: Transaction) => {
            const grid = await this.gridRepository.create(user.id, matrix, t);
            await this.userService.subtractCredit(user.email, cost, t);
            return grid;
        });
    }

    public async findAll(userId: string) {
        return await this.gridRepository.findAll(userId);
    }

    public async checkStatus(gridId: string) {
        return await this.requestService.checkStatus(gridId);
    }

    public async history(gridId: string, filter: Filter) {
        return await this.gridRepository.findAllGridHistory(gridId, filter);
    }

    public async pending(gridId: string) {
        return await this.requestService.pending(gridId);
    }

    // check if user has enough credit and compute the path
    public async solve(gridId: string, points: Points, userId: string) {
        const grid = await this.findById(gridId);

        const numberOfRows = grid.instance.grid.matrix.length;
        const numberOfColumns = grid.instance.grid.matrix[0].length;

        this.validatePointBounds(
            points.start.x,
            points.start.y,
            numberOfRows,
            numberOfColumns,
            'start',
        );
        this.validatePointBounds(
            points.goal.x,
            points.goal.y,
            numberOfRows,
            numberOfColumns,
            'goal',
        );

        const instance = new AStarFinder(grid.instance);
        const cost = calculateCreationCost(
            grid.instance.grid.matrix.length,
            grid.instance.grid.matrix[0].length,
        );

        const user = await this.userService.findById(userId);

        await this.userService.checkCredit(user.credit, cost);

        const path = instance.findPath(points.start, points.goal);
        const pathTime = path.length;
        let pathCost = 0;
        for (let i = 1; i < path.length; i++) {
            const dx = Math.abs(path[i][0] - path[i - 1][0]);
            const dy = Math.abs(path[i][1] - path[i - 1][1]);
            pathCost += dx === 1 && dy === 1 ? Math.SQRT2 : 1;
        }

        await this.userService.subtractCredit(user.email, cost);
        return { path, pathTime, pathCost };
    }

    // create a request and update the grid if the user is the creator
    public async reqUpdate(
        modifies: number[][],
        gridId: string,
        userId: string,
    ) {
        const grid = await this.findById(gridId);

        const numberOfRows = grid.instance.grid.matrix.length;
        const numberOfColumns = grid.instance.grid.matrix[0].length;

        for (const [x, y] of modifies) {
            this.validatePointBounds(x, y, numberOfRows, numberOfColumns);
        }

        const request = await this.requestService.create(
            modifies,
            gridId,
            userId,
        );

        if (userId === grid.user_id) {
            return this.update(grid, modifies, request);
        } else return request;
    }

    // update the grid, save the old version and approve the associated request
    public async update(grid: Grid, modifies: number[][], request: Request) {
        const oldMatrix = grid.instance.grid.matrix;

        const newMatrix = oldMatrix.map((row) => [...row]);

        for (const [x, y] of modifies) {
            newMatrix[x][y] = newMatrix[x][y] === 0 ? 1 : 0;
        }

        return await db.transaction(async (t) => {
            await this.gridRepository.update(
                oldMatrix,
                newMatrix,
                request.id,
                grid.id,
                t,
            );

            if (request.user_id !== grid.user_id) {
                const user = await this.userService.findById(request.user_id);
                const cost = calculateUpdateCost(modifies.length);
                await this.userService.subtractCredit(user.email, cost, t);
            }
            await this.requestService.approve(request.id, true, t);

            return request;
        });
    }

    public async findById(gridId: string) {
        const grid = await this.gridRepository.findById(gridId);

        if (!grid) {
            throw new AppError('grid not found', StatusCodes.NOT_FOUND);
        }
        return grid;
    }

    private validatePointBounds(
        x: number,
        y: number,
        numberOfRows: number,
        numberOfColumns: number,
        pointName?: string,
    ) {
        if (x < 0 || x >= numberOfColumns || y < 0 || y >= numberOfRows) {
            const label = pointName
                ? `${pointName} coordinates`
                : 'coordinates';
            throw new AppError(
                `${label} [${x}, ${y}] are out of grid bounds`,
                StatusCodes.BAD_REQUEST,
            );
        }
    }
}

export const gridService = GridService.getInstance();
