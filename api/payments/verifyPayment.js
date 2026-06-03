// api/payments/verifyPayment.js

/**
 * Pings the server to see if the database status has changed to "PAID"
 */
async function checkPaymentStatus(transactionId) {
    try {
        const response = await fetch(`http://localhost:8000/api/payments/status/${transactionId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        return data; // Returns { success: true, status: "PAID" }
        
    } catch (error) {
        console.error('Status Fetch Error:', error);
        return { success: false, message: 'Could not check status.' };
    }
}