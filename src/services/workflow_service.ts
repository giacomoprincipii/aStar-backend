import { gridService, type GridService } from '../services/grid_service.js';
import {
    requestService,
    type RequestService,
} from '../services/request_service.js';
import { userService, type UserService } from './user_service.js';
import { calculateUpdateCost } from '../utils/pricing.js';

export class WorkflowService {
    private static instance: WorkflowService | null = null;
    private gridService: GridService;
    private requestService: RequestService;
    private userService: UserService;

    private constructor() {
        this.gridService = gridService;
        this.requestService = requestService;
        this.userService = userService;
    }

    public static getInstance() {
        if (!WorkflowService.instance) {
            WorkflowService.instance = new WorkflowService();
        }
        return WorkflowService.instance;
    }

    // check if the user is the creator, then approve or reject the request
    public async approveReq(
        requestId: number,
        isApproved: boolean,
        userId: string,
    ) {
        const request = await this.requestService.findById(requestId);

        const grid = await this.gridService.findById(request.grid_id);

        await this.requestService.isCreator(userId, grid.user_id);
        await this.requestService.isAlreadyApproved(request);

        if (!isApproved) {
            await this.requestService.approve(requestId, isApproved);
            return { message: 'request rejected succesfully.' };
        } else {
            const user = await this.userService.findById(request.user_id);

            const cost = calculateUpdateCost(request.modifies.length);
            await this.userService.checkCredit(user.credit, cost);

            await this.gridService.update(grid, request.modifies, request);
            return { message: 'request accepted succesfully.' };
        }
    }
}

export const workflowService = WorkflowService.getInstance();
