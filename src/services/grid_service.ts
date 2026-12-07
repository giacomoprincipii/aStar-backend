import {
    gridRepository,
    type GridRepository,
} from '../repositories/grid_repository.js';
import {
    userRepository,
    type UserRepository,
} from '../repositories/user_repository.js';
import {
    requestRepository,
    type RequestRepository,
} from '../repositories/request_repository.js';
import type { Filter } from '../types/types.js';
import { AppError } from '../errors/custom_errors.js';
import type { Points } from '../types/types.js';
import { AStarFinder } from 'astar-typescript';

export class GridService {
    private static instance: GridService | null = null;
    private gridRepository: GridRepository;
    private userRepository: UserRepository;
    private requestRepository: RequestRepository;

    private constructor() {
        this.gridRepository = gridRepository;
        this.userRepository = userRepository;
        this.requestRepository = requestRepository;
    }

    public static getInstance() {
        if (!GridService.instance) {
            GridService.instance = new GridService();
        }
        return GridService.instance;
    }

    public async create(userId: string, matrix: number[][]) {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError('user not found.', 404);
        }
        const cost = this.calculateCreationCost(
            matrix.length,
            matrix[0].length,
        );

        if (user.credit < cost) {
            throw new AppError('insufficient credits.', 400);
        }

        const grid = await this.gridRepository.create(user.id, matrix);

        const result = await this.userRepository.subtractCredit(
            user.email,
            cost,
        );

        if (!result) {
            throw new Error();
        }

        return grid;
    }

    public async findAll() {
        return await this.gridRepository.findAll();
    }

    public async checkStatus(gridId: string) {
        const requests = await this.requestRepository.checkPending(gridId);

        if (requests.length !== 0) {
            return 'there is pending requests.';
        }
        return `there isn't pending requests.`;
    }

    public async history(gridId: string, filter: Filter) {
        return await this.gridRepository.findAllGridHistory(gridId, filter);
    }

    public async pending(gridId: string) {
        return await this.requestRepository.checkPending(gridId);
    }

    public async solve(gridId: string, points: Points, userId: string) {
        const grid = await this.gridRepository.findById(gridId);

        if (!grid) {
            throw new AppError('grid not found', 404);
        }

        const instance = new AStarFinder(grid.instance);
        const cost = this.calculateCreationCost(
            grid.instance.grid.matrix.length,
            grid.instance.grid.matrix[0].length,
        );

        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError('user not found.', 404);
        }

        if (user.credit < cost) {
            throw new AppError('insufficient credits.', 400);
        }

        const path = instance.findPath(points.start, points.goal);
        const result = await this.userRepository.subtractCredit(
            user.email,
            cost,
        );

        if (!result) {
            throw new Error();
        }

        return path;
    }

    private calculateCreationCost(width: number, length: number) {
        return width * length * 0.025;
    }

    public async newRequest(
        modifies: number[][],
        gridId: string,
        userId: string,
    ) {
        const request = await this.requestRepository.create(
            modifies,
            gridId,
            userId,
        );

        if (!request) {
            throw new AppError(`can't create the request.`, 400);
        }

        const grid = await this.gridRepository.findById(gridId);

        if (!grid) {
            throw new AppError('grid not found.', 404);
        }

        if (userId === grid.user_id) {
            return this.update(gridId, modifies, request.id);
        } else return { immediate: false, message: request };
    }

    public async update(
        gridId: string,
        modifies: number[][],
        requestId: number,
    ) {
        const grid = await this.gridRepository.findById(gridId);

        if (!grid) {
            throw new AppError('grid not found.', 404);
        }

        const oldMatrix = grid.instance.grid.matrix;
        const numberOfRows = oldMatrix.length;
        const numberOfColumns = oldMatrix[0].length;

        for (const [x, y] of modifies) {
            if (x < 0 || x >= numberOfRows || y < 0 || y >= numberOfColumns) {
                throw new AppError(
                    `coordinates [${x}, ${y}] are out of grid bounds.`,
                    400,
                );
            }
        }

        const newMatrix = oldMatrix.map((row) => [...row]);

        for (const [x, y] of modifies) {
            newMatrix[x][y] = newMatrix[x][y] === 0 ? 1 : 0;
        }

        const result = await this.gridRepository.update(
            oldMatrix,
            newMatrix,
            requestId,
            gridId,
        );

        if (!result) {
            throw new AppError(`can't update the grid.`, 400);
        }

        await this.requestRepository.approve(requestId, true);

        return { immediate: true, message: 'grid updated.' };
    }

    public calculateUpdateCost(numberOfModifies: number) {
        return numberOfModifies * 0.35;
    }

    public async findById(gridId: string) {
        return await this.gridRepository.findById(gridId);
    }
}

export const gridService = GridService.getInstance();
