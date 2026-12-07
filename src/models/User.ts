import { db } from '../connections/db.js';
import { Model, DataTypes, CreationOptional } from 'sequelize';

interface UserAttributes {
    id: string;
    name: string;
    surname: string;
    admin: boolean;
    email: string;
    password: string;
    credit: number;
}

interface UserCreationAttributes {
    name: string;
    surname: string;
    admin: boolean;
    email: string;
    password: string;
}

export class User extends Model<UserAttributes, UserCreationAttributes> {
    declare id: CreationOptional<string>;
    declare name: string;
    declare surname: string;
    declare admin: boolean;
    declare email: string;
    declare password: string;
    declare credit: CreationOptional<number>;
}

User.init(
    {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        surname: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        admin: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        credit: {
            type: DataTypes.DECIMAL(7, 3),
            defaultValue: 0.0,
            allowNull: false,
        },
    },
    {
        sequelize: db,
        tableName: 'users',
        timestamps: false,
    },
);
