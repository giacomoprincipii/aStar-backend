import { Grid } from '../models/Grid.js';
import { Transaction } from 'sequelize';

export class GridDAO {
    private static instance: GridDAO | null = null;
    private gridModel: typeof Grid;

    private constructor() {
        this.gridModel = Grid;
    }

    public static getInstance() {
        if (!GridDAO.instance) {
            GridDAO.instance = new GridDAO();
        }
        return GridDAO.instance;
    }

    public async create(userId: string, matrix: number[][], t?: Transaction) {
        return await this.gridModel.create(
            {
                size: [matrix.length, matrix[0].length],
                instance: {
                    grid: {
                        matrix,
                    },
                },
                user_id: userId,
            },
            { transaction: t },
        );
    }

    public async findAll(userId: string) {
        return await this.gridModel.findAll({
            where: {
                user_id: userId,
            },
        });
    }

    public async findById(gridId: string) {
        return await this.gridModel.findByPk(gridId);
    }

    public async updateMatrix(
        matrix: number[][],
        gridId: string,
        t?: Transaction,
    ) {
        await this.gridModel.update(
            {
                instance: { grid: { matrix } },
            },
            {
                where: {
                    id: gridId,
                },
                transaction: t,
            },
        );
    }
}

export const gridDAO = GridDAO.getInstance();
