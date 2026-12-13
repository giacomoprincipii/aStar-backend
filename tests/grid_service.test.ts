import { describe, expect, it, jest, afterEach } from '@jest/globals';
import { gridService } from '../src/services/grid_service.js';
import { gridRepository } from '../src/repositories/grid_repository.js';
import { userService } from '../src/services/user_service.js';
import { AppError } from '../src/errors/custom_errors.js';
import { Grid } from '../src/models/Grid.js';
import { User } from '../src/models/User.js';
import { AStarFinder } from 'astar-typescript';
import { Points } from '../src/types/types.js';

describe('test for solve()', () => {

    const mockGrid = {
        id: '80cd7260-8f45-47a7-a93a-201bcfa56ad1',
        size: [6, 3],
        instance: {
            grid: {
                matrix: [
                    [0, 1, 0, 1, 1, 0],
                    [0, 0, 0, 1, 0, 1],
                    [0, 0, 0, 1, 0, 0]
                ]
            }
        },
        user_id: '26046dc0-5ddb-4b04-9d27-ae1622575415'
    } as Grid;

    const mockPoints = {
            start: { x: 0, y: 0 },
            goal: { x: 1, y: 2 },
        } as Points;

    const mockUser = {
            id: '26046dc0-5ddb-4b04-9d27-ae1622575415',
            name: 'Connor',
            surname: 'Savile',
            admin: false,
            email: 'csavile5@netlog.com',
            password: 'oL3&&8KB#',
            credit: 54.275
        } as User;

    const mockCost = 0.45

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('compute the optimal path, pathTime, pathCost and deduct credits', async () => {        
        const mockPath = [
            [0, 0],
            [1, 1],
            [1, 2]
        ];

        jest.spyOn(gridRepository, 'findById').mockResolvedValue(mockGrid);
        jest.spyOn(userService, 'findById').mockResolvedValue(mockUser);
        jest.spyOn(AStarFinder.prototype, 'findPath').mockReturnValue(mockPath);
        const subtractCreditSpy = jest.spyOn(userService, 'subtractCredit').mockResolvedValue();

        const result = await gridService.solve(mockGrid.id, mockPoints, mockUser.id);

        expect(subtractCreditSpy).toHaveBeenCalledWith(mockUser.email, mockCost);
        expect(result).toEqual({
            path: mockPath,
            pathTime: 3,
            pathCost: Math.SQRT2 + 1,
        });
    });

    it(`throws an 'AppError' and doesen't deduct credits because start and/or goal are out of bounds`, async () => {
        const mockOutOfBoundsPoints = { ...mockPoints, goal: { x: 4, y: 7 } } as Points

        jest.spyOn(gridRepository, 'findById').mockResolvedValue(mockGrid);
        const findPathSpy = jest.spyOn(AStarFinder.prototype, 'findPath');
        const subtractCreditSpy = jest.spyOn(userService, 'subtractCredit').mockResolvedValue();

        await expect(
            gridService.solve(mockGrid.id, mockOutOfBoundsPoints, mockUser.id)
        ).rejects.toThrow(AppError);
        expect(findPathSpy).not.toHaveBeenCalled();
        expect(subtractCreditSpy).not.toHaveBeenCalled();
    });

    it(`throws an 'AppError' and doesen't deduct credits because user's credits are insufficient`, async () => {
        const mockOutOfCreditsUser = { ...mockUser, credit: 0 } as User

        jest.spyOn(gridRepository, 'findById').mockResolvedValue(mockGrid);
        jest.spyOn(userService, 'findById').mockResolvedValue(mockOutOfCreditsUser);
        const findPathSpy = jest.spyOn(AStarFinder.prototype, 'findPath');
        const subtractCreditSpy = jest.spyOn(userService, 'subtractCredit').mockResolvedValue();

        await expect(
            gridService.solve(mockGrid.id, mockPoints, mockOutOfCreditsUser.id)
        ).rejects.toThrow(AppError);
         expect(findPathSpy).not.toHaveBeenCalled();
        expect(subtractCreditSpy).not.toHaveBeenCalled();
    });
});
