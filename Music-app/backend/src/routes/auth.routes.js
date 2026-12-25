const express = require('express')
const authController = require('../controllers/auth.controller')

const router = express.Router()

// Auth Routes - Login & Register
router.post('/register', authController.registerUser)
router.post('/login', authController.loginUser)

router.post('/logout', authController.logoutUser)

module.exports = router