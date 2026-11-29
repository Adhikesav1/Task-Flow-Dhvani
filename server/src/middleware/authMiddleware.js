const jwt = require('jsonwebtoken');
const appError = require('../utils/appError')


//checks whether the incoming request has valid JWT token
const protect = (req,res,next)=>{
    //separting header
    const authHeader = req.headers.authorization;


    //empty header or bearer missing return error
    if(!authHeader||!authHeader.startsWith('Bearer ')){
        return next(new appError('Not authroized, Access token missing', 401));
    };

    // to split and store the token after bearer
    const token = authHeader.split(' ')[1];


    try{
        //verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {userId: decoded.userId, role: decoded.role};
        next();
    }catch(err){
        return next(new appError('Access token Invalid or expired',401));
    }
};

//authorization to rpotect the admin only paths
const requireRole = (...roles)=>{
    return (req,res,next)=>{
        if(!req.user||!roles.includes(req.user.role)){
            return next(new appError('Forbidden: insufficient permissions', 403));
        }
        next();
   };
};

module.exports={protect,requireRole};