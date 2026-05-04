import { sendResponse } from '../utils/responseHandler.js';

export const login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return sendResponse(res, 400, false, "Email and password are required");
    }

    if (email === "admin@gmail.com" && password === "1234") {
        return sendResponse(res, 200, true, "Login Success");
    }

    return sendResponse(res, 401, false, "Invalid Credentials");
};
