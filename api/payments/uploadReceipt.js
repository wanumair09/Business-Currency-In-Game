// api/payments/uploadReceipt.js

/**
 * Uploads a receipt image to the server for manual Admin verification.
 * @param {string} transactionId - The ID of the failed/pending order
 * @param {File} imageFile - The actual image file from an <input type="file">
 * @returns {Object} - Success or error message
 */
async function submitReceipt(transactionId, imageFile) {
    try {
        // We use FormData instead of JSON because we are sending an actual file
        const formData = new FormData();
        formData.append('transactionId', transactionId);
        formData.append('receipt', imageFile);

        const response = await fetch('http://localhost:8000/api/payments/upload-receipt', {
            method: 'POST',
            // Note: We do NOT set 'Content-Type' when using FormData; the browser sets it automatically with the boundary code.
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to upload receipt.');
        }

        return data; 
    } catch (error) {
        console.error('Receipt Upload Error:', error);
        return { success: false, message: error.message };
    }
}