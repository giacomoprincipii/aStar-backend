import { db } from '../connections/db.js';
import { Model, DataTypes, CreationOptional } from 'sequelize';
import { Request } from './Request.js';

interface OldGridAttributes {
    id: string;
    matrix: number[][];
    timestamp: Date;
    request_id: number;
}

interface OldGridCreationAttributes {
    matrix: number[][];
    request_id: number;
}

export class OldGrid extends Model<
    OldGridAttributes,
    OldGridCreationAttributes
> {
    declare id: CreationOptional<string>;
    declare matrix: number[][];
    declare timestamp: CreationOptional<Date>;
    declare request_id: number;
}

OldGrid.init(
    {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
        },
        matrix: {
            type: DataTypes.ARRAY(DataTypes.ARRAY(DataTypes.INTEGER)),
            allowNull: false,
        },
        timestamp: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        request_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Request,
                key: 'id',
            },
        },
    },
    {
        sequelize: db,
        tableName: 'oldgrids',
        timestamps: false,
    },
);
