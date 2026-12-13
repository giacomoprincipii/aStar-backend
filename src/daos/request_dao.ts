import { Transaction } from 'sequelize';
import { Request } from '../models/Request.js';
import { stat } from '../types/enums.js';

export class RequestDAO {
    private static instance: RequestDAO | null = null;
    private requestModel: typeof Request;

    private constructor() {
        this.requestModel = Request;
    }

    public static getInstance() {
        if (!RequestDAO.instance) {
            RequestDAO.instance = new RequestDAO();
        }
        return RequestDAO.instance;
    }

    public async checkPending(gridId: string) {
        return await this.requestModel.findAll({
            where: {
                grid_id: gridId,
                status: 'pending',
            },
        });
    }

    public async create(modifies: number[][], gridId: string, userId: string) {
        return await this.requestModel.create({
            modifies,
            grid_id: gridId,
            user_id: userId,
        });
    }

    public async approve(
        requestId: number,
        isApproved: boolean,
        t?: Transaction,
    ) {
        const status = isApproved ? stat.approved : stat.rejected;

        await this.requestModel.update(
            { status },
            {
                where: {
                    id: requestId,
                },
                transaction: t,
            },
        );
    }

    public async findById(id: number) {
        return await this.requestModel.findByPk(id);
    }
}

export const requestDAO = RequestDAO.getInstance();
