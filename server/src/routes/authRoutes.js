const express = require('express');
const rateLimit = require('express-rate-limit');
// importing function from auth controller
const {getCaptcha} = require('../controllers/authController');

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

router.get('/captcha', captchaLimiter, getCaptcha);

module.exports = router;