import { User } from './User.js';
import { Grid } from './Grid.js';
import { Request } from './Request.js';
import { OldGrid } from './OldGrid.js';

User.hasMany(Grid, { foreignKey: 'user_id' });
Grid.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Request, { foreignKey: 'user_id' });
Request.belongsTo(User, { foreignKey: 'user_id' });

Grid.hasMany(Request, { foreignKey: 'grid_id' });
Request.belongsTo(Grid, { foreignKey: 'grid_id' });

Request.hasOne(OldGrid, { foreignKey: 'request_id' });
OldGrid.belongsTo(Request, { foreignKey: 'request_id' });
