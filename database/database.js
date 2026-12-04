require('dotenv').config()
const mongoose = require('mongoose')
const URI = process.env.MONGOOSE_URI

mongoose.connect(URI)
.then(() => {
    console.log('Database connected successfully')
})
.catch((error) => {
    console.log('Connection to database failed', error.message)
})