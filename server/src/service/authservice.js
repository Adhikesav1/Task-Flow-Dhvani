const User = require('../models/user');
const appError = require('../utils/appError');
const {verifyCaptcha} = require('./captchaService');
const {generateOtp, verifyOtp} = require('./otpService');
const RefreshToken = require('../models/refreshTokens');
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  getRefreshExpiryDate,
} = require('../utils/tokenUtils');
const { default: refreshTokens } = require('../models/refreshTokens');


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
    const otp = await generateOtp(email,'login');
    console.log(`login otp sent ${otp} tot ${email}`);

    return {
        message: 'OTP sent to email, Please Verify to complete Login'
    }
};


const verifyLogin = async ({ email, otp}) =>{
    // waits till otps comes through
    await verifyOtp(email , 'login',otp);
    // finds user by email
    const user = await User.findOne({email});
    // if no user throws error
    if(!user){
        throw new appError('User not Found', 404);
    }
    // actual jwt tokenn15 mins lived
    const accessToken = generateAccessToken(user);

    // 64 bit token http cookie storage only
    const rawRefreshToken = generateRefreshToken();

    //saves a session record in mongo db
    await RefreshToken.create({
        user:user._id,
        // hashing the raw token
        tokenHash: hashToken(rawRefreshToken),
        // 7 day expiry set
        expiresAt: getRefreshExpiryDate(),
    });
    

    return{
        accessToken,
        refreshToken:rawRefreshToken,
        user:{
            id:user._id,
            name:user.name,
            email: user.email,
            role:user.role,

        },
    };
};

//refresh Token roatation : delete old token, issue new access.
const refresh = async(rawRefreshToken)=>{
    //check if token missing
    if(!rawRefreshToken){
        throw new appError('Refresh token missing', 401);
    }

    // take raw token and hash it 
    const tokenHash = hashToken(rawRefreshToken);
    // find and delete the old token by id first
    const existingToken = await RefreshToken.findOneAndDelete({tokenHash});
    // Checks token expiry
    if(!existingToken||existingToken.expiresAt<Date.now()){
        throw new appError('Invalid or expired refresh token', 401);
    }
    //find user by id to check user exists
    const user = await User.findById(existingToken.user);
    if(!user){
        throw new appError('User no longer exists', 401);
    }

    // generate new tokens
    const newAccessToken = generateAccessToken(user);
    const newRawRefreshToken = generateRefreshToken();
    await RefreshToken.create({
        user:user._id,
        tokenHash: hashToken(newRawRefreshToken),
        expiresAt: getRefreshExpiryDate(),
    });
    
    // return new tokens
    return{
        accessToken: newAccessToken,
        refreshToken:newRawRefreshToken,
        user:{
            id:user._id,
            name:user.name,
            email: user.email,
            role:user.role,

        },
    };
};

const logout = async(rawrefreshToken)=>{
    // checks for undefined
    if(rawrefreshToken){
        //db cleanup for old token
        await RefreshToken.deleteOne({tokenHash:hashToken(rawrefreshToken)});
    }
}


module.exports={
    register,
    login,
    verifyEmail,
    logout,
    refresh,
    verifyLogin
}