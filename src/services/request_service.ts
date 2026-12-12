import {
    requestRepository,
    type RequestRepository,
} from '../repositories/request_repository.js';
import { AppError, UserError } from '../errors/custom_errors.js';
import { stat } from '../types/enums.js';
import type { Request } from '../models/Request.js';
import { StatusCodes } from 'http-status-codes';
import { Transaction } from 'sequelize';

export class RequestService {
    private static instance: RequestService | null = null;
    private requestRepository: RequestRepository;

    private constructor() {
        this.requestRepository = requestRepository;
    }

    public static getInstance() {
        if (!RequestService.instance) {
            RequestService.instance = new RequestService();
        }
        return RequestService.instance;
    }

    public async isAlreadyApproved(request: Request) {
        if (request.status !== stat.pending) {
            throw new AppError(
                `the request has already been approved/rejected`,
                StatusCodes.BAD_REQUEST,
            );
        }
    }

    public async isCreator(userId: string, creatorId: string) {
        if (userId !== creatorId) {
            throw new UserError(
                'to accept/reject the request you must be the creator',
            );
        }
    }

    public async approve(requestId: number, status: boolean, t?: Transaction) {
        await this.requestRepository.approve(requestId, status, t);
    }

    public async checkStatus(gridId: string) {
        const requests = await this.pending(gridId);

        if (requests.length !== 0) {
            return 'there are pending requests';
        }
        return `there aren't any pending requests`;
    }

    public async pending(gridId: string) {
        return await this.requestRepository.checkPending(gridId);
    }

    public async findById(id: number) {
        const request = await this.requestRepository.findById(id);
        if (!request) {
            throw new AppError(`request not found`, StatusCodes.NOT_FOUND);
        }
        return request;
    }

    public async create(modifies: number[][], gridId: string, userId: string) {
        return await this.requestRepository.create(modifies, gridId, userId);
    }
}

export const requestService = RequestService.getInstance();
