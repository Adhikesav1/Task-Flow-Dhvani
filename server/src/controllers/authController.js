// importing just the create captcha from service layer
const {createCaptcha} = require('../service/captchaService');
const authService = require('../service/authservice');
const user = require('../models/user');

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

        res.cookie('token', token,{
            //maintains in browser alone
            httpOnly: true,
            //cookie work only in that site
            sameSite: 'strict',
            //one day expiry
            maxAge: 24*60*60*1000,
        })

        //sends 200 success and data of captcha to frontend
        res.status(200).json({
            success:true,
            message: 'Login Successful',
            data:{user},
        });
    }
    catch(err){
        next(err);
    }
};

const logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'strict',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};


module.exports = {
    getCaptcha,
    register,
    login, 
    verifyEmail,
    logout,
};