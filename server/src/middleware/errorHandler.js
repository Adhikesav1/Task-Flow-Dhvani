const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    //sends http response as json
    res.status(statusCode).json({
        success:false,
        message,
    });
}

module.exports = errorHandler;