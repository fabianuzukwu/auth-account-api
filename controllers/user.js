const User = require( '../models/user' );
const bcrypt = require( 'bcrypt' );
const otp_generator = require( 'otp-generator' );
const { signUpTemplate, resendOtpTemplate } = require( '../utils/emailTemplate' );
const sendEmail = require( '../utils/email' );
const jwt = require( 'jsonwebtoken' );
const cloudinary = require( '../config/cloudinary' );
const fs = require( 'fs' );
const userResponse = require('../utils/userResponse')


exports.registerUser = async ( req, res ) => {
    try {
        const { fullName, email, password } = req.body;
        const user = await User.findOne( { email: email.toLowerCase() } );
        if ( user ) {
            return res.status( 400 ).json( {
                message: `User with email: ${ email } already exists.`
            } );
        }

        const saltedRounds = bcrypt.genSalt( Number( process.env.SALTED_ROUNDS ) );
        const hashedPassword = bcrypt.hash( password, saltedRounds );

        const otp = otp_generator.generate( 6, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false } );

        const otpExpireAt = new Date( Date.now() + 5 * 60 * 1000 );

        const data = {
            fullName,
            email: email.toLowerCase(),
            password: hashedPassword,
            otp,
            otpExpireAt
        };

        const newUser = new User( data );
        await newUser.save();

        const emailContent = {
            name: newUser.fullName,
            email: newUser.email,
            subject: 'Welcome to User Auth Test',
            htmlContent: signUpTemplate( newUser.fullName, otp, otpExpireAt.toLocaleString() )
        };

        await sendEmail( emailContent );

        res.status( 201 ).json( {
            message: 'User signed up successfully',
            data: userResponse(newUser)
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.verifyEmail = async ( req, res ) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findOne( { email: email.toLowerCase() } );
        if ( !user ) {
            return res.status( 404 ).json( {
                message: 'User not found'
            } );
        }

        if ( user.isVerified ) {
            return res.status( 400 ).json( {
                message: 'User already verified, please process to login.'
            } );
        }

        if ( user.otp !== otp || user.otpExpireAt < new Date() ) {
            return res.status( 400 ).json( {
                message: 'Invalid OTP or OTP Expired.'
            } );
        }

        user.otp = null;
        user.otpExpireAt = null;
        isVerified = true;

        await user.save();

        res.status( 200 ).json( {
            message: 'User Account Verified Successfully',
            data: userResponse(user)
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.resendOtp = async ( req, res ) => {
    try {
        const { email } = req.body;
        const user = await User.findOne( { email: email.toLowerCase() } );
        if ( !user ) {
            return res.status( 404 ).json( {
                messagge: 'User not found'
            } );
        }

        if ( user.isVerified ) {
            return res.status( 400 ).json( {
                message: 'User already verified, please process to login.'
            } );
        }

        const otp = otp_generator.generate( 6, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false } );

        const otpExpireAt = new Date( Date.now() + 5 * 60 * 1000 );
        const emailContent = {
            subject: 'OTP Reset',
            email,
            name: user.fullName,
            htmlContent: resendOtpTemplate( user.fullName, otp, otpExpiresAt.toLocaleString() )
        };

        user.otp = otp;
        user.otpExpireAt = otpExpireAt;
        await sendEmail( emailContent );
        await user.save();

        res.status( 200 ).json( {
            message: 'New OTP sent, please check your email.'
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.login = async ( req, res ) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne( { email: email.toLowerCase() } );
        if ( !user ) {
            return res.status( 404 ).json( {
                messagge: 'User not found'
            } );
        }

        const isPasswordCorrect = bcrypt.compare( password, user.password );
        if ( !isPasswordCorrect ) {
            return res.status( 400 ).json( {
                message: 'Incorrect Password'
            } );
        }

        if ( !user.isVerified ) {
            return res.status( 400 ).json( {
                message: "User not verified, please check your email for the OTP sent to you."
            } );
        }

        const token = jwt.sign( {
            id: user._id,
            email: user.email
        }, process.env.JWT_SECRET, { expiresIn: '30 minutes' } );

        res.status( 200 ).json( {
            message: 'User logged in successfully',
            data: userResponse(user),
            token
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.forgotPassword = async ( req, res ) => {
    try {
        const { email } = req.body;
        const user = await User.findOne( { email: email.toLowerCase() } );
        if ( !user ) {
            return res.status( 404 ).json( {
                messagge: 'User not found'
            } );
        }

        const otp = otp_generator.generate( 6, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false } );


        const otpExpireAt = new Date( Date.now() + 5 * 60 * 1000 );
        const emailContent = {
            subject: 'Password Reset',
            email,
            name: user.fullName,
            htmlContent: `<html><head></head><body><p>Hi ${ user.fullName },</p>Your password reset was initialized, below is your OTP and will expire by ${ otpExpireAt.toLocaleString() }. If you did not initiate this request, please disregard this email <br> ${ otp } </p></body></html>`

        };

        user.otp = otp;
        user.otpExpireAt = otpExpireAt;
        await sendEmail( emailContent );
        await user.save();

        res.status( 200 ).json( {
            message: "Forgot Password was successful, OTP has been sent to your email."
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.resetPassword = async ( req, res ) => {
    try {
        const { email, otp, newPassword } = req.body;

        const user = await User.findOne( { email: email.toLowerCase() } );
        if ( !user ) {
            return res.status( 404 ).json( {
                message: 'User not found'
            } );
        }

        if ( user.otp !== otp ) {
            return res.status( 401 ).json( {
                message: 'Invalid OTP'
            } );
        }



        const saltedRounds = await bcrypt.genSalt( Number( process.env.SALTED_ROUNDS ) );
        const hashedPassword = await bcrypt.hash( newPassword, saltedRounds );

        user.password = hashedPassword;
        user.otp = null;
        user.otpExpireAt = null;
        await user.save();

        res.status( 200 ).json( {
            message: 'Password reset successfully'
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.changePassword = async ( req, res ) => {
    try {
        const { id } = req.user;
        const user = await User.findById( id );
        const { currentPassword, newPassword, confirmPassword } = req.body;
        if ( newPassword !== confirmPassword ) {
            return res.status( 400 ).json( {
                message: 'Password does not match'
            } );
        }

        const verifyPassword = await bcrypt.compare( currentPassword, user.password );
        if ( !verifyPassword ) {
            return res.status( 400 ).json( {
                message: 'Incorrect Password'
            } );
        }

        const saltedRounds = await bcrypt.genSalt( Number( process.env.SALTED_ROUNDS ) );
        const hashedPassword = await bcrypt.hash( newPassword, saltedRounds );

        user.password = hashedPassword;
        await user.save();

        res.status( 200 ).json( {
            message: 'Password changed successfully'
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.getAProfile = async ( req, res ) => {
    try {
        const { id } = req.user;
        const user = await User.findById( id );

        if ( !user ) {
            return res.status( 404 ).json( {
                message: 'User not found'
            } );
        }

        res.status( 200 ).json( {
            message: 'User found',
            data: userResponse(user)
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.updateProfile = async ( req, res ) => {
    try {
        const { id } = req.user;
        const { fullName } = req.body;

        const user = await User.findById( id );
        if ( !user ) {
            return res.status( 404 ).json( {
                message: 'User not found'
            } );
        }

        const data = {
            fullName
        };
        const updatedProfile = await User.findByIdAndUpdate( id, data, { new: true } );
        res.status( 200 ).json( {
            message: 'User Profile updated successfully',
            data: userResponse(updatedProfile)
        } );
    } catch ( error ) {
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};

exports.profilePictureUpload = async ( req, res ) => {
    try {
        const { id } = req.user;
        const file = req.file;
        const user = await User.findById( id );

        if ( !user ) {
            fs.unlinkSync( file.path );
            return res.status( 404 ).json( {
                message: 'User not found'
            } );
        }

        if ( !file ) {
            return res.status( 400 ).json( {
                message: 'Please upload an image'
            } );
        }

        const result = await cloudinary.uploader.upload( file.path );
        const data = {
            imageId: result.public_id,
            imageUrl: result.secure_url
        };

        user.profilePicture = data;
        await user.save();

        fs.unlinkSync( file.path );

        res.status(200).json({
            message: 'Profile picture uploaded successfuly',
            data: userResponse(user)
        })

    } catch ( error ) {
        if ( error ) {
            if ( req.file ) {
                fs.unlinkSync( req.file.path );
            }
        }
        res.status( 500 ).json( {
            message: error.message
        } );
    }
};