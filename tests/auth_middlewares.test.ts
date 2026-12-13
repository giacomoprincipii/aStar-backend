import { describe, expect, it, jest, afterEach } from '@jest/globals';
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { isAuth } from '../src/middlewares/auth_middlewares.js';
import { TokenError } from '../src/errors/custom_errors.js';

declare global {
    namespace Express {
        interface Request {
            userId?: string;
            isAdmin?: boolean;
        }
    }
}

describe('test for isAuth()', () => {
    const mockRes = {} as Response;
    
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('validate token, sets req.userId and req.isAdmin and calls next()', () => {
        const mockReq = {
            headers: {
                authorization: 'Bearer valid-token',
            },
        } as Request;

        const mockNext: NextFunction = jest.fn();
       
        const verifySpy = jest.spyOn(jwt, 'verify').mockImplementation(() => ({ id: '26046dc0-5ddb-4b04-9d27-ae1622575415', isAdmin: false }));

        isAuth(mockReq, mockRes, mockNext);

        expect(verifySpy).toHaveBeenCalledWith('valid-token', expect.anything());
        expect(mockReq.userId).toBe('26046dc0-5ddb-4b04-9d27-ae1622575415');
        expect(mockReq.isAdmin).toBe(false);
        expect(mockNext).toHaveBeenCalled();
    });

    it('calls next(err) with TokenError when authorization header is missing', () => {
        const mockReq = { headers: {} } as Request;

        const mockNext: NextFunction = jest.fn();

        const verifySpy = jest.spyOn(jwt, 'verify');

        isAuth(mockReq, mockRes, mockNext);

        expect(verifySpy).not.toHaveBeenCalled();
        expect(mockNext).toHaveBeenCalledWith(expect.any(TokenError));
    });

    it('calls next(err) with TokenError when authorization header does not have 2 parts', () => {
        const mockReq = {
            headers: { authorization: 'Bearer' },
        } as Request;

        const mockNext: NextFunction = jest.fn();

        const verifySpy = jest.spyOn(jwt, 'verify');

        isAuth(mockReq, mockRes, mockNext);

        expect(verifySpy).not.toHaveBeenCalled();
        expect(mockNext).toHaveBeenCalledWith(expect.any(TokenError));
    });

    it(`calls next() with TokenError when token does not start with 'Bearer'`, () => {
        const mockReq = {
            headers: { authorization: 'Basic abc123token' },
        } as Request;

        const mockNext: NextFunction = jest.fn();

        const verifySpy = jest.spyOn(jwt, 'verify');

        isAuth(mockReq, mockRes, mockNext);

        expect(verifySpy).not.toHaveBeenCalled();
        expect(mockNext).toHaveBeenCalledWith(expect.any(TokenError));
    });

    it('forwards jwt.verify error to next(err) when token is invalid or expired', () => {
        const mockReq = {
            headers: { authorization: 'Bearer expired-token' },
        } as Request;

        const mockNext: NextFunction = jest.fn();

        const jwtError = new jwt.JsonWebTokenError('invalid signature');

        jest.spyOn(jwt, 'verify').mockImplementation(() => {
            throw jwtError;
        });

        isAuth(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(jwtError);
        expect(mockReq.userId).toBeUndefined();
    });
});
