// importing just the create captcha from service layer
const {createCaptcha} = require('../service/captchaService');
const authService = require('../service/authservice');
const user = require('../models/user');
const {
  REFRESH_COOKIE_NAME,
  setRefreshCookie,
  clearRefreshCookie,
} = require('../utils/tokenUtils');

// method to create the captcha
const getCaptcha = async (req, res, next)=>{
    try{
        const data = await createCaptcha();

        //sends 200 success and data of captcha to frontend
        res.status(200).json({
            success:true,
            data,
        });
    }
    catch(err){
        next(err);
    }
};

const register = async (req, res, next)=>{
    try{
        const result = await authService.register(req.body);

        //sends 200 success and data of captcha to frontend
        res.status(201).json({
            success:true,
            message: result.message,
            data:{user:result.user},
        });
    }
    catch(err){
        next(err);
    }
};

const verifyEmail = async (req, res, next)=>{
    try{
        const result = await authService.verifyEmail(req.body);

        //sends 200 success and data of captcha to frontend
        res.status(200).json({
            success:true,
            message: result.message,
            data:{user:result.user},
        });
    }
    catch(err){
        next(err);
    }
};
const login = async (req, res, next)=>{
    try{
        const { user,token } = await authService.login(req.body);

        //sends 200 success and data of captcha to frontend
        res.status(200).json({
            success:true,
            message: 'Login Successful',
            user,
        });
    }
    catch(err){
        next(err);
    }
};

const verifyLogin = async (req, res, next)=>{
    try{
        const {accessToken, refreshToken, user} =await authService.verifyLogin(req.body);
        setRefreshCookie(res,refreshToken);
        //sends 200 success and data of captcha to frontend
        res.status(200).json({
            success:true,
            accessToken,
            user,
        });
    }
    catch(err){
        next(err);
    }
};

const refresh = async (req, res, next)=>{
    try{
        const incomingToken = req.cookies[REFRESH_COOKIE_NAME];
        const {acccessToken, refreshToken, user} =await authService.refresh(incomingToken)
        setRefreshCookie(res,refreshToken);
        //sends 200 success and data of captcha to frontend
        res.status(200).json({
            success:true,
            acccessToken,
            user,
        });
    }
    catch(err){
        clearRefreshCookie(res);
        next(err);
    }
};

const logout = async (req, res, next) => {
  try{
        const incomingToken = req.cookies[REFRESH_COOKIE_NAME];
        await authService.logout(incomingToken);
        clearRefreshCookie(res);
         //sends 200 success and data of captcha to frontend
        res.status(200).json({
            success:true,
            message: 'Logout Successful',
        });
    }
    catch(err){
        next(err);
    }
};


module.exports = {
    getCaptcha,
    register,
    login, 
    verifyEmail,
    logout,
    verifyLogin,
    refresh,
};