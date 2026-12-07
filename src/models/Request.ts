import { db } from '../connections/db.js';
import { Model, DataTypes, CreationOptional } from 'sequelize';
import { Grid } from './Grid.js';
import { User } from './User.js';
import type { stat } from '../types/enums.js';

interface RequestAttributes {
    id: number;
    create_date: Date;
    status: stat;
    modifies: number[][];
    grid_id: string;
    user_id: string;
}

interface RequestCreationAttributes {
    modifies: number[][];
    grid_id: string;
    user_id: string;
}

export class Request extends Model<
    RequestAttributes,
    RequestCreationAttributes
> {
    declare id: CreationOptional<number>;
    declare create_date: CreationOptional<Date>;
    declare status: CreationOptional<stat>;
    declare modifies: number[][];
    declare grid_id: string;
    declare user_id: string;
}

Request.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },
        create_date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        status: {
            type: DataTypes.ENUM('pending', 'approved', 'rejected'),
            allowNull: false,
            defaultValue: 'pending',
        },
        modifies: {
            type: DataTypes.ARRAY(DataTypes.ARRAY(DataTypes.INTEGER)),
            allowNull: false,
        },
        grid_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: Grid,
                key: 'id',
            },
        },
        user_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: User,
                key: 'id',
            },
        },
    },
    {
        sequelize: db,
        tableName: 'requests',
        timestamps: false,
    },
);
