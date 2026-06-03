// api/orders/createOrder.js

async function createNewOrder(orderData) {
    try {
        const response = await fetch('http://localhost:8000/api/orders/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();
        return data; // Returns { success: true, transactionId: "TXN-..." }
        
    } catch (error) {
        console.error('API Connection Error:', error);
        return { success: false, message: 'Could not connect to the backend server.' };
    }
}