const request = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const userModel = require('../model/user.model')

jest.mock('../model/user.model')
jest.mock('bcrypt')

process.env.JWT_SECRET_KEY = 'test-secret-key'

describe('Auth API (/api/auth)', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('POST /api/auth/register', () => {
        it('should register a new user and return 200 with cookie', async () => {
            userModel.findOne.mockResolvedValue(null)
            bcrypt.hash.mockResolvedValue('hashed-password')
            userModel.create.mockResolvedValue({
                _id: 'user-123',
                username: 'testuser',
                email: 'test@example.com',
                role: 'user',
            })

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    username: 'testuser',
                    email: 'test@example.com',
                    password: 'password123',
                })

            expect(res.statusCode).toBe(200)
            expect(res.body.message).toBe('user created succesfully')
            expect(res.body.user).toEqual({
                id: 'user-123',
                username: 'testuser',
                email: 'test@example.com',
                role: 'user',
            })
            expect(res.headers['set-cookie']).toBeDefined()
        })

        it('should return 401 if user already exists', async () => {
            userModel.findOne.mockResolvedValue({
                _id: 'existing-id',
                username: 'testuser',
                email: 'test@example.com',
            })

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    username: 'testuser',
                    email: 'test@example.com',
                    password: 'password123',
                })

            expect(res.statusCode).toBe(401)
            expect(res.body.message).toBe('user already exits')
        })
    })

    describe('POST /api/auth/login', () => {
        it('should log in an existing user and return 200 with cookie', async () => {
            userModel.findOne.mockResolvedValue({
                _id: 'user-123',
                username: 'testuser',
                email: 'test@example.com',
                password: 'hashed-password',
                role: 'artist',
            })
            bcrypt.compare.mockResolvedValue(true)

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'test@example.com',
                    password: 'password123',
                })

            expect(res.statusCode).toBe(200)
            expect(res.body.message).toBe('User logged in successfully')
            expect(res.body.user).toEqual({
                id: 'user-123',
                username: 'testuser',
                email: 'test@example.com',
                role: 'artist',
            })
            expect(res.headers['set-cookie']).toBeDefined()
        })

        it('should return 401 if user does not exist', async () => {
            userModel.findOne.mockResolvedValue(null)

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'missing@example.com',
                    password: 'password123',
                })

            expect(res.statusCode).toBe(401)
            expect(res.body.message).toBe('Invalid credentials')
        })

        it('should return 401 if password is invalid', async () => {
            userModel.findOne.mockResolvedValue({
                _id: 'user-123',
                username: 'testuser',
                email: 'test@example.com',
                password: 'hashed-password',
                role: 'user',
            })
            bcrypt.compare.mockResolvedValue(false)

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'test@example.com',
                    password: 'wrong-password',
                })

            expect(res.statusCode).toBe(401)
            expect(res.body.message).toBe('Invalid password')
        })
    })

    describe('POST /api/auth/logout', () => {
        it('should clear the token cookie and return 200', async () => {
            const res = await request(app).post('/api/auth/logout')

            expect(res.statusCode).toBe(200)
            expect(res.body.message).toBe('User logged out successfully')
            expect(res.headers['set-cookie'][0]).toContain('token=;')
        })
    })
})
