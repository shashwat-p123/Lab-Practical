import app from './app.js';
import http from 'http';

const PORT = 3001;
const BASE_URL = `http://localhost:${PORT}`;

const server = http.createServer(app);

const runTests = async () => {
    let passed = 0;
    let failed = 0;

    const assertResponse = async (name, promise, expectedStatus, expectedSuccess) => {
        try {
            const res = await promise;
            const body = await res.json();
            const isOk = res.status === expectedStatus && body.success === expectedSuccess;
            if (isOk) {
                console.log(`✅ [PASS] ${name}`);
                passed++;
            } else {
                console.log(`❌ [FAIL] ${name} | Expected Status: ${expectedStatus}, Success: ${expectedSuccess}`);
                console.log(`     Got Status: ${res.status}, Success: ${body.success}`);
                console.log(`     Response Body:`, body);
                failed++;
            }
            return body;
        } catch (err) {
            console.log(`❌ [ERROR] ${name} | ${err.message}`);
            failed++;
        }
    };

    console.log("\n--- Starting API Tests ---\n");

    // 1. Root route
    await assertResponse('Root Route (GET /)', fetch(`${BASE_URL}/`), 200, true);

    // 2. Login Failure (Wrong credentials)
    await assertResponse('Login Failure (POST /login)', fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'wrong', password: 'wrong' })
    }), 401, false);

    // 3. Login Success
    await assertResponse('Login Success (POST /login)', fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@gmail.com', password: '1234' })
    }), 200, true);

    // 4. Get Users (Empty)
    await assertResponse('Get Users Empty (GET /users)', fetch(`${BASE_URL}/users`), 200, true);

    // 5. Create User
    const createUserBody = await assertResponse('Create User (POST /users)', fetch(`${BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'John Doe', email: 'john@example.com' })
    }), 201, true);

    // 6. Create User (Duplicate email validation)
    await assertResponse('Duplicate User (POST /users)', fetch(`${BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Jane Doe', email: 'john@example.com' })
    }), 400, false);

    let userId = '';
    if (createUserBody && createUserBody.data) {
        userId = createUserBody.data.id;
    }

    // 7. Get User by ID
    if (userId) {
        await assertResponse('Get User by ID (GET /users/:id)', fetch(`${BASE_URL}/users/${userId}`), 200, true);
    } else {
        console.log(`❌ [FAIL] Skipping Get User by ID (no user ID returned from previous step)`);
        failed++;
    }

    // 8. Delete User
    if (userId) {
        await assertResponse('Delete User (DELETE /users/:id)', fetch(`${BASE_URL}/users/${userId}`, {
            method: 'DELETE'
        }), 200, true);
    } else {
        console.log(`❌ [FAIL] Skipping Delete User (no user ID returned from previous step)`);
        failed++;
    }

    // 9. Get User by ID (Not Found)
    await assertResponse('Get User Not Found (GET /users/:id)', fetch(`${BASE_URL}/users/nonexistent`), 404, false);

    // 10. 404 Route
    await assertResponse('404 Route (GET /random)', fetch(`${BASE_URL}/random`), 404, false);

    console.log(`\n--- Tests Completed: ${passed} Passed, ${failed} Failed ---\n`);
    
    server.close(() => {
        process.exit(failed > 0 ? 1 : 0);
    });
};

server.listen(PORT, () => {
    runTests();
});
