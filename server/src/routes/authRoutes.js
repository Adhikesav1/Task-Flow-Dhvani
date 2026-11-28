const express = require('express');
const rateLimit = require('express-rate-limit');
// importing function from auth controller
const {registerSchema, 
    verifyEmailSchema, 
    loginSchema} = require('../login/validators/authValidator');
const validate  = require('../middleware/validate');
const authController = require('../controllers/authController');


    const router = express.Router();
//create an limit on how many requests could be made 
const captchaLimiter = rateLimit({
    //1 min 
    windowMs: 60*1000,
    // max 20 requests per IP within an minute
    max: 20, 
    message: {
        success: false,
        message: 'Too many requests, Please try again shortly',
    }
});


//create an limit on how many requests could be made for auth 
const authlimiter = rateLimit({
    //15 min 
    windowMs:15*60*1000,
    // max 20 requests per IP within an minute
    max: 20, 
    message: {
        success: false,
        message: 'Too many requests, Please try again shortly',
    }
});


router.get('/captcha', captchaLimiter, authController.getCaptcha);
router.post('/register', authlimiter, validate(registerSchema), authController.register);
router.post('/login', authlimiter, validate(loginSchema), authController.login);
router.post('/verifyEmail', authlimiter, validate(verifyEmailSchema), authController.verifyEmail);
router.post('/verifyLogin', validate(verifyEmailSchema), authController.verifyLogin);
router.post('/refresh', authlimiter, authController.refresh);
router.post('/logout', authlimiter, authController.logout);


module.exports = router;