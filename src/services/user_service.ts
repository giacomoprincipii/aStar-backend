import {
    userRepository,
    type UserRepository,
} from '../repositories/user_repository.js';
import jwt from 'jsonwebtoken';
import { PRIVATE_KEY } from '../config/env.js';
import { AppError } from '../errors/custom_errors.js';
import { StatusCodes } from 'http-status-codes';
import { Transaction } from 'sequelize';

export class UserService {
    private static instance: UserService | null = null;
    private userRepository: UserRepository;

    private constructor() {
        this.userRepository = userRepository;
    }

    public static getInstance() {
        if (!UserService.instance) {
            UserService.instance = new UserService();
        }
        return UserService.instance;
    }

    // check if the password is correct for the given email, then generate the jwt
    public async genJwtToken(email: string, password: string) {
        const user = await this.userRepository.findByEmail(email);

        if (!user) {
            throw new AppError('invalid credential', StatusCodes.UNAUTHORIZED);
        }

        if (user.password !== password) {
            throw new AppError('invalid credential', StatusCodes.UNAUTHORIZED);
        }

        const userToken = jwt.sign(
            {
                id: user.id,
                isAdmin: user.admin,
            },
            PRIVATE_KEY,
            {
                algorithm: 'RS256',
                expiresIn: '1h',
            },
        );

        return userToken;
    }

    public async recharge(email: string, credit: number) {
        await this.findByEmail(email);
        await this.addCredit(email, credit);
    }

    public async addCredit(email: string, credit: number) {
        await this.userRepository.addCredit(email, credit);
    }

    public async subtractCredit(
        email: string,
        credit: number,
        t?: Transaction,
    ) {
        await this.userRepository.subtractCredit(email, credit, t);
    }

    public async findByEmail(email: string) {
        const user = await this.userRepository.findByEmail(email);

        if (!user) {
            throw new AppError('user not found', StatusCodes.NOT_FOUND);
        }
        return user;
    }

    public async findById(id: string) {
        const user = await this.userRepository.findById(id);

        if (!user) {
            throw new AppError('user not found', StatusCodes.NOT_FOUND);
        }
        return user;
    }

    public checkCredit(credit: number, price: number) {
        if (credit < price) {
            throw new AppError('insufficient credits', StatusCodes.UNAUTHORIZED);
        }
    }
}

export const userService = UserService.getInstance();
