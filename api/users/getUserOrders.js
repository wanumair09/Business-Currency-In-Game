// api/users/getUserOrders.js
async function fetchUserOrders(userId) { // <--- Added userId parameter
    try {
        // <--- Updated the URL to point to the new route
        const response = await fetch(`http://localhost:8000/api/users/${userId}/orders`); 
        const data = await response.json();
        return data; 
    } catch (error) {
        return { success: false, message: 'Could not connect to database.' };
    }
}