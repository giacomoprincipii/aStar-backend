import { userDAO, type UserDAO } from '../daos/user_dao.js';

export class UserRepository {
    private static instance: UserRepository | null = null;
    private userDAO: UserDAO;

    private constructor() {
        this.userDAO = userDAO;
    }

    public static getInstance() {
        if (!UserRepository.instance) {
            UserRepository.instance = new UserRepository();
        }
        return UserRepository.instance;
    }

    public async findByEmail(email: string) {
        return await this.userDAO.findByEmail(email);
    }

    public async findById(id: string) {
        return await this.userDAO.findById(id);
    }

    public async addCredit(email: string, credit: number) {
        return await this.userDAO.addCredit(email, credit);
    }

    public async subtractCredit(email: string, cost: number) {
        return await this.userDAO.subtractCredit(email, cost);
    }
}

export const userRepository = UserRepository.getInstance();
