// api/orders/trackOrder.js

/**
 * Fetches the real-time status of a specific transaction.
 * @param {string} transactionId - The ID of the order (e.g., TXN-8F92A1B)
 * @returns {Object} - The backend response containing the status (Pending, Success, Failed)
 */
async function trackOrderStatus(transactionId) {
    try {
        const response = await fetch(`http://localhost:8000/api/orders/status/${transactionId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Order not found.');
        }

        return data; 
    } catch (error) {
        console.error('Order Tracking Error:', error);
        return { success: false, message: error.message };
    }
}