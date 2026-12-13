import { gridDAO, type GridDAO } from '../daos/grid_dao.js';
import { oldGridDAO, type OldGridDAO } from '../daos/oldgrid_dao.js';
import type { Filter } from '../types/types.js';
import { Transaction } from 'sequelize';

export class GridRepository {
    private static instance: GridRepository | null = null;
    private gridDAO: GridDAO;
    private oldGridDAO: OldGridDAO;

    private constructor() {
        this.gridDAO = gridDAO;
        this.oldGridDAO = oldGridDAO;
    }

    public static getInstance() {
        if (!GridRepository.instance) {
            GridRepository.instance = new GridRepository();
        }
        return GridRepository.instance;
    }

    public async create(userId: string, matrix: number[][], t?: Transaction) {
        return await this.gridDAO.create(userId, matrix, t);
    }

    public async findAll(userId: string) {
        return await this.gridDAO.findAll(userId);
    }

    public async findAllGridHistory(gridId: string, filter: Filter) {
        return await this.oldGridDAO.findAll(gridId, filter);
    }

    public async findById(gridId: string) {
        return await this.gridDAO.findById(gridId);
    }

    public async update(
        oldMatrix: number[][],
        newMatrix: number[][],
        requestId: number,
        gridId: string,
        t?: Transaction,
    ) {
        await this.oldGridDAO.create(requestId, oldMatrix, t);
        await this.gridDAO.updateMatrix(newMatrix, gridId, t);
    }
}

export const gridRepository = GridRepository.getInstance();
