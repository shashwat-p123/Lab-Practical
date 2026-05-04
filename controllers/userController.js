import { sendResponse } from '../utils/responseHandler.js';
import { randomUUID } from 'crypto';

let users = [];

export const getAllUsers = (req, res) => {
    return sendResponse(res, 200, true, "Users retrieved successfully", users);
};

export const getUserById = (req, res) => {
    const { id } = req.params;
    const user = users.find(u => u.id === id);

    if (!user) {
        return sendResponse(res, 404, false, "User not found");
    }

    return sendResponse(res, 200, true, "User retrieved successfully", user);
};

export const createUser = (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return sendResponse(res, 400, false, "Name and email are required");
    }

    const emailExists = users.some(u => u.email === email);
    if (emailExists) {
        return sendResponse(res, 400, false, "Email already exists");
    }

    const newUser = {
        id: randomUUID(),
        name,
        email
    };

    users.push(newUser);
    return sendResponse(res, 201, true, "User created successfully", newUser);
};

export const deleteUser = (req, res) => {
    const { id } = req.params;
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
        return sendResponse(res, 404, false, "User not found");
    }

    const deletedUser = users.splice(userIndex, 1)[0];
    return sendResponse(res, 200, true, "User deleted successfully", deletedUser);
};
