const jwt =  require('jsonwebtoken');
const User = require('../models/user');
const appError = require('../utils/appError');
const {verifyCaptcha} = require('./captchaService');
const {generateOtp, verifyOtp} = require('./otpService');

const signToken = (userId) =>{

    // ,{} options to expire token set here along with jwt token creation
    return jwt.sign({id:userId},process.env.JWT_SECRET,{
        expiresIn: process.env.JWT_EXPIRES_IN||'1d',
    });
};

const register = async ({name, email, password, captchaId, captchaAnswer}) =>{

    //verifying for error and other things
    await verifyCaptcha(captchaId,captchaAnswer);

    const existingUser = await User.findOne({email});
    if(existingUser){
        throw new appError('An account with this email already exists', 409);
    }

    const user = await User.create({name, email, password});

    const otp = await generateOtp(email, 'register');
    console.log(`otp is sent ${otp} to ${email}`);

    return{
        user,
        message: 'Registration successfull, please verify your email with the Otp sent.',
    };

};

const verifyEmail = async ({ email, otp}) =>{
    const user = await User.findOne({email});
    if(!user){
        throw new appError('User not Found', 404);
    }

    if (user.isVerified){
        throw new appError('Email is already verified', 400);
    }

    await verifyOtp(email, 'register', otp);

    user.isVerified = true;
    await user.save();

    return{
        user,
        message: ' Email has been verified successfully. You can Login IN.',
    };
};


const login = async ({email, password, captchaId, captchaAnswer}) =>{
    await verifyCaptcha(captchaId,captchaAnswer);

    const user = await User.findOne({email}).select('+password');
    if(!user||!(await user.comparePassword(password))){
        throw new appError('Invalid user name or password', 401);
    }
    if(!user.isVerified){
        throw new appError('Please verify you email before loggin in', 403);
    }
    const token = signToken(user._id);

    return{
        user, token,
    };
};


module.exports={
    register,
    login,
    verifyEmail,
}