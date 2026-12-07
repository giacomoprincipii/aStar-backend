import { db } from '../connections/db.js';
import { Model, DataTypes, CreationOptional } from 'sequelize';
import { User } from './User.js';

export interface AStarConfig {
    grid: {
        matrix: number[][];
    };
}

interface GridAttributes {
    id: string;
    size: number[];
    instance: AStarConfig;
    user_id: string;
}

interface GridCreationAttributes {
    size: number[];
    instance: AStarConfig;
    user_id: string;
}

export class Grid extends Model<GridAttributes, GridCreationAttributes> {
    declare id: CreationOptional<string>;
    declare size: number[];
    declare instance: AStarConfig;
    declare user_id: string;
}

Grid.init(
    {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
        },
        size: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: false,
        },
        instance: {
            type: DataTypes.JSONB,
            defaultValue: {},
            allowNull: false,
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
        tableName: 'grids',
        timestamps: false,
    },
);
