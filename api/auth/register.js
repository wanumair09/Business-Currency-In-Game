// api/auth/register.js

/**
 * Sends registration data to the backend API.
 * @param {string} name - The user's full name
 * @param {string} email - The user's email address
 * @param {string} password - The user's secure password
 * @returns {Object} - The backend response (success or error)
 */
async function registerUser(name, email, password) {
    try {
        const response = await fetch('http://localhost:8000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Registration failed.');
        }

        return data; // Contains success message and possibly a login token
    } catch (error) {
        console.error('Registration Error:', error);
        return { success: false, message: error.message };
    }
}