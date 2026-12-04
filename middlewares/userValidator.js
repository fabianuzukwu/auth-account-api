const Joi = require( 'joi' );

exports.userRegisterValidator = ( req, res, next ) => {
    const registerSchema = Joi.object( {
        fullName: Joi.string().trim().regex( /^(?=(?:.*[a-zA-Z]){3})[a-zA-Z ]+$/ ).required().messages( {
            'any.required': 'Full name is Required',
            'string.empty': 'Full name cannot be empty',
            'string.pattern.base': 'Full name must contain only letters and spaces, with at least 3 letters.'
        } ),
        email: Joi.string().trim().email().required().messages( {
            'any.required': 'Email is required',
            'string.empty': 'Email cannot be empty',
            'string.email': 'Email must be a valid email address'
        } ),
        password: Joi.string().regex( /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/ ).required().messages( {
            'any.required': 'Password is required',
            'string.empty': 'Password cannot be Empty',
            'string.pattern.base': 'Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character.'
        } ),
        confirmPassword: Joi.string().valid( Joi.ref( 'password' ) ).required().messages( {
            'any.only': 'Passwords do not match.',
            'any.required': 'Please confirm your password.',
        } )
    } );

    const { error } = registerSchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();
};


exports.verifyOtpValidator = ( req, res, next ) => {
    const bodySchema = Joi.object( {
        email: Joi.string().trim().email().required().messages( {
            'any.required': 'Email is required',
            'string.empty': 'Email cannot be empty',
            'string.email': 'Email must be a valid email address'
        } ),
        otp: Joi.string().trim().regex( /^\d{6}$/ ).required().messages( {
            'any.required': 'OTP is required',
            'string.empty': 'OTP cannot be empty',
            'string.pattern.base': 'OTP must be a 6 digit number.'
        } )
    } );

    const { error } = bodySchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();
};

exports.resendOtpValidator = ( req, res, next ) => {
    const bodySchema = Joi.object( {
        email: Joi.string().trim().email().required().messages( {
            'any.required': 'Email is required',
            'string.empty': 'Email cannot be empty',
            'string.email': 'Email must be a valid email address'
        } )
    } );

    const { error } = bodySchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();
};

exports.loginValidator = ( req, res, next ) => {
    const bodySchema = Joi.object( {
        email: Joi.string().trim().email().required().messages( {
            'any.required': 'Email is required',
            'string.empty': 'Email cannot be empty',
            'string.email': 'Email must be a valid email address'
        } ),
        password: Joi.string().required().messages( {
            'any.required': 'Password is required',
        } )
    } );

    const { error } = bodySchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();
};

exports.forgotPasswordValidator = ( req, res, next ) => {
    const bodySchema = Joi.object( {
        email: Joi.string().trim().email().required().messages( {
            'any.required': 'Email is required',
            'string.empty': 'Email cannot be empty',
            'string.email': 'Email must be a valid email address'
        } ),
    } );

    const { error } = bodySchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();
};

exports.resetPasswordValidator = ( req, res, next ) => {
    const bodySchema = Joi.object( {
        newPassword: Joi.string().regex( /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/ ).required().messages( {
            'any.required': 'New password is required',
            'string.empty': 'New password cannot be Empty',
            'string.pattern.base': 'New password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character.'
        } ),
         confirmPassword: Joi.string().valid( Joi.ref( 'newPassword' ) ).required().messages( {
            'any.only': 'Passwords do not match.',
            'any.required': 'Please confirm your password.',
        } ),
        email: Joi.string().trim().email().required().messages( {
            'any.required': 'Email is required',
            'string.empty': 'Email cannot be empty',
            'string.email': 'Email must be a valid email address'
        } ),
        otp: Joi.string().trim().regex( /^\d{6}$/ ).required().messages( {
            'any.required': 'OTP is required',
            'string.empty': 'OTP cannot be empty',
            'string.pattern.base': 'OTP must be a 6 digit number.'
        } )
    } );

    const { error } = bodySchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();

};

exports.changePasswordValidator = ( req, res, next ) => {
    const bodySchema = Joi.object( {
        currentPassword: Joi.string().required().messages( {
            'any.required': 'Current password is required',
        } ),
        newPassword: Joi.string().regex( /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/ ).required().messages( {
            'any.required': 'New password is required',
            'string.empty': 'New password cannot be Empty',
            'string.pattern.base': 'New password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character.'
        } ),
        confirmPassword: Joi.string().valid( Joi.ref( 'newPassword' ) ).required().messages( {
            'any.only': 'Passwords do not match.',
            'any.required': 'Please confirm your New password.',
        } )
    } );

    const { error } = bodySchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();
};

exports.updateUserValidator =(req, res , next) => {
     const bodySchema = Joi.object( {
        fullName: Joi.string().trim().regex( /^(?=(?:.*[a-zA-Z]){3})[a-zA-Z ]+$/ ).optional().messages( {
            'string.empty': 'Full name cannot be empty',
            'string.pattern.base': 'Full name must contain only letters and spaces, with at least 3 letters.'
        } )
    } );

    const { error } = bodySchema.validate( req.body );
    if ( error ) {
        return res.status( 400 ).json( {
            message: error.details[ 0 ].message
        } );
    }

    next();
}