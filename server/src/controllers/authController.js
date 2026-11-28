// importing just the create captcha from service layer
const {createCaptcha} = require('../service/captchaService');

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

module.exports = {
    getCaptcha,
};