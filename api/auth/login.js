// api/auth/login.js

/**
 * Authenticates a user and stores their session token.
 * @param {string} email - The user's email address
 * @param {string} password - The user's password
 * @returns {Object} - The backend response
 */
async function loginUser(email, password) {
    try {
        const response = await fetch('http://localhost:8000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Invalid email or password.');
        }

        // Save the authentication token and user info to the browser's memory
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userData', JSON.stringify(data.user));

        return data; 
    } catch (error) {
        console.error('Login Error:', error);
        return { success: false, message: error.message };
    }
}