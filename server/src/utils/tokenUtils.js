const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const REFRESH_COOKIE_NAME='refreshToken';
const SEVEN_DAYS_VALUE = 7*24*60*60*1000;

// create token time 15 mins set , signs it with token
const generateAccessToken =(user)=>{
    return jwt.sign(
        {userId: user._id.toString(), role:user.role},
        process.env.JWT_SECRET,
        {expiresIn:'10s'}
    );
};

// After this every method is onyl refreshCookie related
//unlike jwt this is random token for refresh time alone
 const generateRefreshToken =() =>{
    return crypto.randomBytes(64).toString('hex');
};

// adding additional security to the raw refresh token
 const hashToken =(token)=>{
    return crypto.createHash('sha256').update(token).digest('hex');
};

// get the expiry date of an token 
 const getRefreshExpiryDate=()=>{
    return new Date(Date.now()+SEVEN_DAYS_VALUE);
};

// standard cookie settings http cookie only, only one site allowed plus specific path mentioned
const cookieOptions={
    httpOnly:true,
    sameSite:'strict',
    //cookies only sent to api/auth paths
    path:'/api/auth'
};

// setting the refresh token with cookie options and expiry too
 const setRefreshCookie =(res,token)=>{
    res.cookie(REFRESH_COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: SEVEN_DAYS_VALUE,
    });
};

// to clear the refresh cookies
 const clearRefreshCookie =(res)=>{
    res.clearCookie(REFRESH_COOKIE_NAME,cookieOptions);
};

module.exports = {
    REFRESH_COOKIE_NAME,
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    getRefreshExpiryDate,
    setRefreshCookie,
    clearRefreshCookie
}