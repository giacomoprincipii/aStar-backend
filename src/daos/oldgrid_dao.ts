import { OldGrid } from '../models/OldGrid.js';
import type { Filter } from '../types/types.js';
import { Request } from '../models/Request.js';
import { Op, WhereOptions } from 'sequelize';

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

    public async create(requestId: number, matrix: number[][]) {
        await this.oldGridModel.create({
            matrix,
            request_id: requestId,
        });
    }

    // execute the query with filters and join the requests table to retrive the status
    public async findAll(gridId: string, filter: Filter) {
        const queryFilter: WhereOptions = {
            grid_id: gridId,
            status: filter.status,
        };

        if (filter.after && filter.before) {
            queryFilter.create_date = {
                [Op.between]: [filter.after, filter.before],
            };
        } else if (filter.after) {
            queryFilter.create_date = { [Op.gte]: filter.after };
        } else if (filter.before) {
            queryFilter.create_date = { [Op.lte]: filter.before };
        }

        return await this.oldGridModel.findAll({
            include: [
                {
                    model: Request,
                    where: queryFilter,
                    attributes: ['status'],
                },
            ],
            order: [['timestamp', 'DESC']],
        });
    }
}

export const oldGridDAO = OldGridDAO.getInstance();
