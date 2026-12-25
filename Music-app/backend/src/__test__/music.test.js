const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../app')
const musicModel = require('../model/music.model')
const albumModel = require('../model/album.model')
const { uploadFile } = require('../services/storage.service')

jest.mock('../model/music.model')
jest.mock('../model/album.model')
jest.mock('../services/storage.service')

process.env.JWT_SECRET_KEY = 'test-secret-key'

const artistToken = jwt.sign(
    { id: 'artist-123', role: 'artist' },
    process.env.JWT_SECRET_KEY
)

const userToken = jwt.sign(
    { id: 'user-123', role: 'user' },
    process.env.JWT_SECRET_KEY
)

describe('Music API (/api/music)', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('POST /api/music/upload', () => {
        it('should upload music for an artist and return 201', async () => {
            uploadFile.mockResolvedValue({
                url: 'https://bucket.s3.region.amazonaws.com/music/test.mp3',
            })
            musicModel.create.mockResolvedValue({
                _id: 'music-1',
                uri: 'https://bucket.s3.region.amazonaws.com/music/test.mp3',
                title: 'My Song',
                artist: 'artist-123',
            })

            const res = await request(app)
                .post('/api/music/upload')
                .set('Cookie', [`token=${artistToken}`])
                .field('title', 'My Song')
                .attach('music', Buffer.from('fake-audio'), 'test.mp3')

            expect(res.statusCode).toBe(201)
            expect(res.body.message).toBe('Music created successfully')
            expect(res.body.music).toEqual({
                id: 'music-1',
                uri: 'https://bucket.s3.region.amazonaws.com/music/test.mp3',
                title: 'My Song',
                artist: 'artist-123',
            })
        })

        it('should return 401 when no token is provided', async () => {
            const res = await request(app).post('/api/music/upload')
            expect(res.statusCode).toBe(401)
        })

        it('should return 403 when a non-artist tries to upload', async () => {
            const res = await request(app)
                .post('/api/music/upload')
                .set('Cookie', [`token=${userToken}`])

            expect(res.statusCode).toBe(403)
        })
    })

    describe('POST /api/music/album', () => {
        it('should create an album for an artist and return 201', async () => {
            albumModel.create.mockResolvedValue({
                _id: 'album-1',
                title: 'My Album',
                artist: 'artist-123',
                musics: ['music-1', 'music-2'],
            })

            const res = await request(app)
                .post('/api/music/album')
                .set('Cookie', [`token=${artistToken}`])
                .send({
                    title: 'My Album',
                    musics: ['music-1', 'music-2'],
                })

            expect(res.statusCode).toBe(201)
            expect(res.body.message).toBe('Album created successfully')
            expect(res.body.album).toEqual({
                id: 'album-1',
                title: 'My Album',
                artist: 'artist-123',
                musics: ['music-1', 'music-2'],
            })
        })

        it('should return 403 when a non-artist tries to create an album', async () => {
            const res = await request(app)
                .post('/api/music/album')
                .set('Cookie', [`token=${userToken}`])
                .send({ title: 'My Album', musics: [] })

            expect(res.statusCode).toBe(403)
        })
    })

    describe('GET /api/music/', () => {
        it('should fetch all musics for a user and return 200', async () => {
            const mockMusics = [{ _id: 'music-1', title: 'Song 1' }]
            musicModel.find.mockReturnValue({
                populate: jest.fn().mockResolvedValue(mockMusics),
            })

            const res = await request(app)
                .get('/api/music/')
                .set('Cookie', [`token=${userToken}`])

            expect(res.statusCode).toBe(200)
            expect(res.body.message).toBe('Musics fetched successfully')
            expect(res.body.musics).toEqual(mockMusics)
        })

        it('should return 401 when no token is provided', async () => {
            const res = await request(app).get('/api/music/')
            expect(res.statusCode).toBe(401)
        })
    })

    describe('GET /api/music/albums', () => {
        it('should fetch all albums for a user and return 200', async () => {
            const mockAlbums = [{ _id: 'album-1', title: 'Album 1' }]
            albumModel.find.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    populate: jest.fn().mockResolvedValue(mockAlbums),
                }),
            })

            const res = await request(app)
                .get('/api/music/albums')
                .set('Cookie', [`token=${userToken}`])

            expect(res.statusCode).toBe(200)
            expect(res.body.message).toBe('Albums fetched successfully')
            expect(res.body.albums).toEqual(mockAlbums)
        })
    })

    describe('GET /api/music/albums/:albumId', () => {
        it('should fetch a single album by id for a user and return 200', async () => {
            const mockAlbum = { _id: 'album-1', title: 'Album 1', musics: [] }
            albumModel.findById.mockReturnValue({
                populate: jest.fn().mockReturnValue({
                    populate: jest.fn().mockResolvedValue(mockAlbum),
                }),
            })

            const res = await request(app)
                .get('/api/music/albums/album-1')
                .set('Cookie', [`token=${userToken}`])

            expect(res.statusCode).toBe(200)
            expect(res.body.message).toBe('Album fetched successfully')
            expect(res.body.album).toEqual(mockAlbum)
        })
    })
})
