const mongoose = require('mongoose')

async function connectDB() {

    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("DATABASE CONNECT HO GAYA")
    } catch(error) {
        console.error("DATABASE CONNECTION FAILED", error)
    }
}

module.exports = connectDB