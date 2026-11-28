const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema(
    {
        email:{
            type:String,
            required: true,
            lowercase: true,
            trim: true,
        },
        otpHash:{
            type: String,
            required: true,
        },
        purpose:{
            type: String,
            enum:['register','login'],
            required: true,

        },
        attempts:{
            type: Number,
            default:0,
        },
        expiresAt:{
            type: Date,
            required: true,
            // mongodb auto deletes on expiry with 0 sec delay
            index:{expires: 0},
        },
    },
    {
        timestamps:true
    }
);

module.exports = mongoose.model('Otp',otpSchema);