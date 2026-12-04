const router = require('express').Router()
const { registerUser, verifyEmail, resendOtp, login, forgotPassword, resetPassword, changePassword, getAProfile, updateProfile, profilePictureUpload } = require( '../controllers/user' );
const { authenticate } = require( '../middlewares/authorization' );
const upload = require( '../middlewares/multer' );
const { userRegisterValidator, verifyOtpValidator, resendOtpValidator, loginValidator, forgotPasswordValidator, resetPasswordValidator, changePasswordValidator, updateUserValidator } = require( '../middlewares/userValidator' );


router.post('/api/auth/register', userRegisterValidator, registerUser)
router.post('/api/auth/verify-otp', verifyOtpValidator, verifyEmail)
router.post('/api/auth/resend-otp', resendOtpValidator, resendOtp)
router.post('/api/auth/login', loginValidator, login)
router.post('/api/auth/forgot-password', forgotPasswordValidator, forgotPassword)
router.post('/api/auth/reset-password', resetPasswordValidator, resetPassword)
router.patch('/api/auth/change-password', authenticate, changePasswordValidator, changePassword)
router.get('/api/users/profile', authenticate, getAProfile)
router.patch('/api/users/profile', authenticate, updateUserValidator, updateProfile)
router.patch('/api/users/profile-picture', authenticate, upload.single('profilePicture'), profilePictureUpload)


module.exports = router