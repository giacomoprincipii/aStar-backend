import { Grid } from '../models/Grid.js';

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

    public async create(userId: string, matrix: number[][]) {
        return await this.gridModel.create({
            size: [matrix.length, matrix[0].length],
            instance: {
                grid: {
                    matrix,
                },
            },
            user_id: userId,
        });
    }

    public async findAll() {
        return await this.gridModel.findAll();
    }

    public async findById(gridId: string) {
        return await this.gridModel.findByPk(gridId);
    }

    public async updateMatrix(matrix: number[][], gridId: string) {
        return await this.gridModel.update(
            {
                instance: { grid: { matrix } },
            },
            {
                where: {
                    id: gridId,
                },
            },
        );
    }
}

export const gridDAO = GridDAO.getInstance();
