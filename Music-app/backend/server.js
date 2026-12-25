require('dotenv').config()
const app = require('./src/app')
const connectDB = require('./src/db/db')

connectDB()

app.listen(3000, () => {
    console.log("SERVER CHAL RAHA PORT NO 3000 PAR")
})