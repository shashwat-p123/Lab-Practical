import express from 'express';
import { sendResponse } from '../utils/responseHandler.js';

const router = express.Router();

router.get('/', (req, res) => {
    return sendResponse(res, 200, true, "Server Running");
});

export default router;
