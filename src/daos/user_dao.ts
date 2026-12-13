import { User } from '../models/User.js';
import { Transaction } from 'sequelize';

export class UserDAO {
    private static instance: UserDAO | null = null;
    private userModel: typeof User;

    private constructor() {
        this.userModel = User;
    }

    public static getInstance() {
        if (!UserDAO.instance) {
            UserDAO.instance = new UserDAO();
        }
        return UserDAO.instance;
    }

    public async findByEmail(email: string) {
        return await this.userModel.findOne({
            where: {
                email,
            },
        });
    }

    public async findById(id: string) {
        return await this.userModel.findByPk(id);
    }

    public async addCredit(email: string, credit: number) {
        const [[, modifiedRow]] = await this.userModel.increment('credit', {
            by: credit,
            where: {
                email,
            },
        });
        return modifiedRow;
    }

    public async subtractCredit(email: string, cost: number, t?: Transaction) {
        const [[, modifiedRow]] = await this.userModel.decrement('credit', {
            by: cost,
            where: {
                email,
            },
            transaction: t,
        });
        return modifiedRow;
    }
}

export const userDAO = UserDAO.getInstance();
