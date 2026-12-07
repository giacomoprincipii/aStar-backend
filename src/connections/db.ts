import { Sequelize } from 'sequelize';
import {
    POSTGRES_DB,
    POSTGRES_PORT,
    POSTGRES_USER,
    POSTGRES_PASSWORD,
} from '../config/env.js';

class Database {
    private static instance: Database | null = null;
    private connection: Sequelize;

    private constructor() {
        this.connection = new Sequelize(
            POSTGRES_DB,
            POSTGRES_USER,
            POSTGRES_PASSWORD,
            {
                host: 'postgres',
                port: POSTGRES_PORT,
                dialect: 'postgres',
            },
        );
    }

    public static getInstance() {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance.connection;
    }
}

export const db = Database.getInstance();
