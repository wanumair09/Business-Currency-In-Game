document.addEventListener('DOMContentLoaded', () => {
    // 1. Retrieve order data from localStorage (saved during checkout)
    const pendingOrder = JSON.parse(localStorage.getItem('pendingOrder'));
    const paymentMethod = localStorage.getItem('paymentMethod') || 'DuitNow QR';

    // 2. Set fallback values in case the user navigates here directly without checking out
    const amount = pendingOrder ? pendingOrder.price : 'RM 0.00';
    // Generate a random transaction ID
    const orderId = 'TXN-' + Math.random().toString(36).substring(2, 9).toUpperCase(); 

    // 3. Target the specific IDs from your HTML
    const amountDisplay = document.getElementById('payment-amount');
    const refDisplay = document.getElementById('order-ref');
    const qrImage = document.getElementById('payment-qr');

    // 4. Update the text on the page
    if (amountDisplay) amountDisplay.innerText = amount;
    if (refDisplay) refDisplay.innerText = orderId;

    // 5. Generate the dynamic QR Code URL
    if (qrImage) {
        // Create a payload string representing the specific payment
        const payload = `PAYMENT:${paymentMethod}|REF:${orderId}|AMT:${amount}`;
        
        // Encode the payload so it is safe to put inside a URL
        const encodedPayload = encodeURIComponent(payload);
        
        // Update the image source to generate the new QR code
        qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedPayload}`;
    }
});