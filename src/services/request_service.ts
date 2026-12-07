import {
    requestRepository,
    type RequestRepository,
} from '../repositories/request_repository.js';
import {
    userRepository,
    type UserRepository,
} from '../repositories/user_repository.js';
import { gridService, type GridService } from '../services/grid_service.js';
import { AppError, UserError } from '../errors/custom_errors.js';
import { stat } from '../types/enums.js';

export class RequestService {
    private static instance: RequestService | null = null;
    private requestRepository: RequestRepository;
    private userRepository: UserRepository;
    private gridService: GridService;

    private constructor() {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.gridService = gridService;
    }

    public static getInstance() {
        if (!RequestService.instance) {
            RequestService.instance = new RequestService();
        }
        return RequestService.instance;
    }

    public async isCreator(
        requestId: number,
        isApproved: boolean,
        userId: string,
    ) {
        const request = await this.requestRepository.findById(requestId);

        if (!request) {
            throw new AppError(`can't find the request.`, 404);
        }

        const grid = await this.gridService.findById(request.grid_id);
        if (!grid) {
            throw new AppError(`can't find the grid`, 404);
        }
        if (userId !== grid.user_id) {
            throw new UserError(
                'to accept/reject the request you must be the creator.',
            );
        }
        if (request.status !== stat.pending) {
            throw new AppError(
                `the request already been approved/rejected.`,
                400,
            );
        }

        if (!isApproved) {
            await this.approve(requestId, isApproved);
            return { message: 'request rejected succesfully.' };
        } else {
            return await this.checkCredit(requestId, isApproved);
        }
    }

    public async approve(requestId: number, status: boolean) {
        const accepted = await this.requestRepository.approve(
            requestId,
            status,
        );
        if (!accepted) {
            throw new AppError(`can't accept the request`, 400);
        }
    }

    public async checkCredit(requestId: number, isApproved: boolean) {
        const request = await this.requestRepository.findById(requestId);
        if (!request) {
            throw new AppError(`request no found`, 404);
        }
        const user = await this.userRepository.findById(request.user_id);
        if (!user) {
            throw new AppError('user not found.', 404);
        }
        const cost = this.gridService.calculateUpdateCost(
            request.modifies.length,
        );
        if (user.credit < cost) {
            throw new AppError('insufficient credits.', 400);
        }
        await this.gridService.update(
            request.grid_id,
            request.modifies,
            requestId,
        );
        const result = await this.userRepository.subtractCredit(
            user.email,
            cost,
        );
        if (!result) {
            throw new Error();
        }
        await this.approve(requestId, isApproved);
        return { message: 'request accepted succesfully.' };
    }
}

export const requestService = RequestService.getInstance();
