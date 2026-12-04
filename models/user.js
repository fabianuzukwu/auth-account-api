const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        unique: true,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    otp: {
        type: String,
        default: null
    },
    otpExpireAt: {
        type: Date,
        default: null
    }, 
    profilePicture: {
        imageId: {
            type: String,
            default: null
        },
        imageUrl: {
            type: String,
            default: null
        }
    }
}, {
    timestamps: true
})

const User = mongoose.model('Users', userSchema)

module.exports = User