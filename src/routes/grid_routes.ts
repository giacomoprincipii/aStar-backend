import { Router } from 'express';
import { gridController } from '../controllers/grid_controller.js';
import { isAuth } from '../middlewares/auth_middlewares.js';
import { validate } from '../middlewares/validate_middlewares.js';
import {
    createSchema,
    historySchema,
    solveSchema,
    updateSchema,
} from '../schemas/grid_schemas.js';
import { hi } from 'zod/locales';

export const gridsRouter = Router();

gridsRouter.post('/', isAuth, validate(createSchema), gridController.create);

gridsRouter.get('/', isAuth, gridController.findAll);

gridsRouter.get('/:id/status', isAuth, gridController.checkStatus);

gridsRouter.get(
    '/:id/history',
    isAuth,
    validate(historySchema, 'query'),
    gridController.history,
);

gridsRouter.get('/:id/requests', isAuth, gridController.pending);

gridsRouter.get(
    '/:id/solve',
    isAuth,
    validate(solveSchema),
    gridController.solve,
);

gridsRouter.patch(
    '/:id',
    isAuth,
    validate(updateSchema),
    gridController.update,
);
