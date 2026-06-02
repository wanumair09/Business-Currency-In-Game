document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Load Order Data from previous page
    const pendingOrder = JSON.parse(localStorage.getItem('pendingOrder'));
    const payButton = document.getElementById('pay-button');
    
    if (pendingOrder) {
        // Inject the saved data into the HTML
        document.getElementById('checkout-item-title').innerText = `${pendingOrder.game} - ${pendingOrder.item}`;
        document.getElementById('checkout-player-id').innerText = `ID: ${pendingOrder.playerId}`;
        document.getElementById('checkout-price').innerText = pendingOrder.price;
        if(payButton) payButton.innerText = `Pay ${pendingOrder.price} Securely`;
    }

    // 2. Payment Method Selection Logic
    const paymentMethods = document.querySelectorAll('.payment-method');
    let selectedMethod = 'DuitNow QR'; // Default

    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            // Reset all boxes to gray border
            paymentMethods.forEach(m => {
                m.classList.remove('border-2', 'border-gaming-neon');
                m.classList.add('border', 'border-gray-700');
            });

            // Make clicked box neon green
            method.classList.remove('border', 'border-gray-700');
            method.classList.add('border-2', 'border-gaming-neon');
            
            // Save the name of the method clicked
            selectedMethod = method.querySelector('span').innerText;
        });
    });

    // 3. Handle Pay Button Click
    if (payButton) {
        payButton.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Save selected method so the QR page knows what to show
            localStorage.setItem('paymentMethod', selectedMethod);
            
            // Move to Payment page
            window.location.href = 'payment.html';
        });
    }
});