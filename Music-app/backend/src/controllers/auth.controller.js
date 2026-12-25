const userModel = require('../model/user.model')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt');


async function registerUser(req, res) {
    const { username, email, password, role = 'user' } = req.body;

    const ifUserExits = await userModel.findOne({
        $or: [
            { username},
            { email }
        ]
    })

    if(ifUserExits) {
        return res.status(401).json({
            message: "user already exits"
        })
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
        username,
        email,
        password: hashedPassword,
        role
    })

    const token = jwt.sign({
        id: user._id,
        role:user.role,
    } , process.env.JWT_SECRET_KEY)

    res.cookie("token", token)

    res.status(200).json({
        message: "user created succesfully",
        user : {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role
        }
    })
}


async function loginUser(req, res) {
    const { username, email, password} = req.body

    const user = await userModel.findOne({
        $or : [
            { username },
            { email }
        ]
    })

    if( !user ) {
        return res.status(401).json({
            message: "Invalid credentials"
        })
    }


    const isPasswordValid = await bcrypt.compare(password, user.password)

    if(! isPasswordValid) {
        return res.status(401).json({
            message: "Invalid password"
        })
    }

    const token = jwt.sign({
        id: user._id,
        role: user.role
    } , process.env.JWT_SECRET_KEY)

    res.cookie("token", token)

    res.status(200).json({
        message: "User logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role
        }
    })
}

async function logoutUser(req, res) {
    res.clearCookie("token")
    res.status(200).json({ message: "User logged out successfully" })
}

module.exports = { registerUser , loginUser, logoutUser}