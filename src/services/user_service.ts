import {
    userRepository,
    type UserRepository,
} from '../repositories/user_repository.js';
import jwt from 'jsonwebtoken';
import { PRIVATE_KEY } from '../config/env.js';
import { AppError } from '../errors/custom_errors.js';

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

    public async genJwsToken(email: string, password: string) {
        const user = await this.userRepository.findByEmail(email);

        if (!user) {
            throw new AppError('invalid credential.', 401);
        }

        if (user.password !== password) {
            throw new AppError('invalid credential.', 401);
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

    public async addCredit(email: string, credit: number) {
        const result = await this.userRepository.addCredit(email, credit);

        if (!result) {
            throw new AppError('user not found.', 404);
        }
    }
}

export const userService = UserService.getInstance();
