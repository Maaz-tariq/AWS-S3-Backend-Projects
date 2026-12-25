const mongoose = require('mongoose')

async function connectDB() {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('data base connect ho gaya')
}

module.exports =  connectDB
