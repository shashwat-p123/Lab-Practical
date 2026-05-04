import { sendResponse } from '../utils/responseHandler.js';

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }
    
    console.error(`[Error] ${err.message || err}`);
    
    const statusCode = err.status || 500;
    const message = statusCode === 404 ? "Route Not Found" : "Internal Server Error";
    
    return sendResponse(res, statusCode, false, message);
};
