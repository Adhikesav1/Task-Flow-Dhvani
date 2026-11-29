const appError = require('../utils/appError');

// accepts both schema and middleware request response
const validate = (schema, source = 'body') => (req,_res, next)=>{

    // storing result
    const result = schema.safeParse(req.body);

    if(!result.success){
        const errors = result.error.issues.map((issue)=>({

            // flatens the ['email'] to 'email' to be sent.
            field:issue.path.join('.'),
            message: issue.message,
            
        }));
        // 422 - unprocessable entity
        return next(new appError('validation failed',422, errors));
    }

    req.body = result.data;
    next();
};
module.exports = validate;