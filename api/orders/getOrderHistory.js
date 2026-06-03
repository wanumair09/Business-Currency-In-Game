// api/orders/getOrderHistory.js

/**
 * Fetches the logged-in user's past orders.
 * @returns {Object} - The backend response containing an array of orders
 */
async function getUserOrderHistory() {
    try {
        // Grab the token we saved during login
        const token = localStorage.getItem('authToken');
        
        if (!token) {
            throw new Error('User is not logged in.');
        }

        const response = await fetch('http://localhost:8000/api/orders/history', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // This proves to the backend who is asking
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to load history.');
        }

        return data; 
    } catch (error) {
        console.error('History Fetch Error:', error);
        return { success: false, message: error.message };
    }
}