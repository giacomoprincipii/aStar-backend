import { Transaction } from 'sequelize';
import { requestDAO, type RequestDAO } from '../daos/request_dao.js';


export class RequestRepository {
    private static instance: RequestRepository | null = null;
    private requestDAO: RequestDAO;

    private constructor() {
        this.requestDAO = requestDAO;
    }

    public static getInstance() {
        if (!RequestRepository.instance) {
            RequestRepository.instance = new RequestRepository();
        }
        return RequestRepository.instance;
    }

    public async checkPending(gridId: string) {
        return await this.requestDAO.checkPending(gridId);
    }

    public async create(modifies: number[][], gridId: string, userId: string) {
        return await this.requestDAO.create(modifies, gridId, userId);
    }

    public async approve(requestId: number, status: boolean, t?: Transaction) {
        return await this.requestDAO.approve(requestId, status, t);
    }

    public async findById(id: number) {
        return await this.requestDAO.findById(id);
    }
}

export const requestRepository = RequestRepository.getInstance();
