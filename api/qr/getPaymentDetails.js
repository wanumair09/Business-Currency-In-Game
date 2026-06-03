// api/payments/getPaymentDetails.js

/**
 * Fetches the specific order details and QR payload for a transaction.
 */
async function fetchQrDetails(transactionId) {
    try {
        const response = await fetch(`http://localhost:8000/api/payments/qr/${transactionId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch QR details.');
        }

        return data; // Returns { success: true, order: {...}, qrPayload: "..." }
    } catch (error) {
        console.error('QR Fetch Error:', error);
        return { success: false, message: error.message };
    }
}