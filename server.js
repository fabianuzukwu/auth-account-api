require('dotenv').config()
require('./database/database')
const express = require('express')
const app = express()
const PORT = process.env.PORT
const userRouter = require('./routers/user')


app.use(express.json())
app.use(userRouter)


app.use( ( err, req, res, next ) => {
    if ( err instanceof multer.MulterError ) {
        
       if ( err.code === 'LIMIT_FILE_SIZE' ) {
            return res.status( 400 ).json( {
                message: 'file Size too large, maximum file size is 5mb'
            } );
        }
    }
    next();
} );

app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`)
})