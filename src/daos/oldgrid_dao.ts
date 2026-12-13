import { OldGrid } from '../models/OldGrid.js';
import type { Filter } from '../types/types.js';
import { Request } from '../models/Request.js';
import { Op, Transaction, WhereOptions } from 'sequelize';
import { stat } from '../types/enums.js';

export class OldGridDAO {
    private static instance: OldGridDAO | null = null;
    private oldGridModel: typeof OldGrid;

    private constructor() {
        this.oldGridModel = OldGrid;
    }

    public static getInstance() {
        if (!OldGridDAO.instance) {
            OldGridDAO.instance = new OldGridDAO();
        }
        return OldGridDAO.instance;
    }

    public async create(
        requestId: number,
        matrix: number[][],
        t?: Transaction,
    ) {
        await this.oldGridModel.create(
            {
                matrix,
                request_id: requestId,
            },
            { transaction: t },
        );
    }

    // execute the query with filters and join the requests table to retrive the status
    public async findAll(gridId: string, filter: Filter) {
        const oldGridWhere: WhereOptions = {};

        if (filter.after && filter.before) {
            oldGridWhere.timestamp = {
                [Op.between]: [filter.after, filter.before],
            };
        } else if (filter.after) {
            oldGridWhere.timestamp = { [Op.gte]: filter.after };
        } else if (filter.before) {
            oldGridWhere.timestamp = { [Op.lte]: filter.before };
        }

        return await this.oldGridModel.findAll({
            where: oldGridWhere,
            include: [
                {
                    model: Request,
                    where: {
                        grid_id: gridId,
                        status: stat.approved,
                    },
                    required: true,
                },
            ],
            order: [['timestamp', 'DESC']],
        });
    }
}

export const oldGridDAO = OldGridDAO.getInstance();
