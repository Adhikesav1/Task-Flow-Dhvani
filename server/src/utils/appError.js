//custom error class 
class appError extends Error {

    //called each time of method call to set statuscode and other values 
    constructor(message, statusCode, errors = []) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;
        Error.captureStackTrace(this, this.constructor);
    }
};

//appError is exported to be used in some other modules.
module.exports= appError;