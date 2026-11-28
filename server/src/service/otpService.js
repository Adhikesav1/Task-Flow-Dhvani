const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const Otp = require('../models/otp');
const appError = require('../utils/appError');

//5 mins
const OTP_EXPIRY= 5*60*1000;
const MAX_ATTEMPTS=3;

const generateOtp = async(email,purpose)=>{

    // remove any exisiting unused otp for this email and purpose
    await Otp.deleteMany({email, purpose});

    // Secure using crypto 6-digit code
    const otp = crypto.randomInt(100000 , 1000000).toString();

    // gen hash code for otp cost 10, 2^10.
    const otpHash=await bcrypt.hash(otp,10);

    await Otp.create({
        email,otpHash,purpose,
        expiresAt:new Date(Date.now()+ OTP_EXPIRY),
    });

    // return plain Otp to client side;;
    return otp
};

const verifyOtp = async (email,purpose,otpInput)=>{
    const record = await Otp.findOne({email, purpose});

    if(!record||record.expiresAt<new Date()){
        if(record) await record.deleteOne();
        throw new appError('Otp has expired or invalid. Please try again', 400);
    }

    const isMatch = await bcrypt.compare(otpInput, record.otpHash);

    if (!isMatch){
        record.attempts +=1;

        if (record.attempts>=MAX_ATTEMPTS){
            await record.deleteOne();
            throw new appError('Maximum Otp Attempts made', 400);

        }
        await record.save();
        const remaining = MAX_ATTEMPTS-record.attempts;
        throw new appError(`Invalid Otp, ${remaining} attempts remain`, 400);
    };

    // single-use delete immediately after use so,
    await record.deleteOne();
    return true;

};

module.exports={
    generateOtp,
    verifyOtp,
};