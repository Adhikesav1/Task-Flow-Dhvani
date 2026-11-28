const mongoose = require('mongoose');

const captchaSchema = new mongoose.Schema(
    {
        answer:{
            type: String,
            required: true,
            lowercase: true,
            //auto trim for clean string
            trim: true,
        },
        expiresAt:{
            type: Date,
            required: true,
            // adding 0 seconds to expiry time of the captcha , if needed to add additional time to expiry add 1, 2.... each value is an second.
            index: { expires:0},
        },
    }
);


module.exports=mongoose.model('Captcha', captchaSchema);