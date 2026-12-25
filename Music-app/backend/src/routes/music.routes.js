const express = require('express')
const musicController = require('../controllers/music.controller')
const multer = require('multer')
const authMiddleware = require('../middleware/auth.middleware')

const upload = multer({ storage: multer.memoryStorage() })

const routes = express.Router()

routes.post('/upload', authMiddleware.authArtist ,upload.single('music') , musicController.createMusic)
routes.post('/album', authMiddleware.authArtist , upload.array('music', 10) ,musicController.createAlbum )

routes.get("/", authMiddleware.authUser, musicController.getAllMusics)
routes.get("/albums", authMiddleware.authUser, musicController.getAllAlbums)

routes.get("/albums/:albumId", authMiddleware.authUser, musicController.getAlbumById)

module.exports = routes