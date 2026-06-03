document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Load pending order from memory
    const pendingOrderData = localStorage.getItem('pendingOrder');
    
    if (!pendingOrderData) {
        alert("No order found! Returning to home.");
        window.location.href = 'index.html';
        return;
    }

    const pendingOrder = JSON.parse(pendingOrderData);

    // 2. Inject order details into HTML
    document.getElementById('checkout-game-image').src = pendingOrder.image;
    document.getElementById('checkout-item-title').innerText = `${pendingOrder.game} - ${pendingOrder.item}`;
    document.getElementById('checkout-player-id').innerText = `ID: ${pendingOrder.playerId}`;
    document.getElementById('checkout-price').innerText = pendingOrder.price;
    
    const payButton = document.getElementById('pay-button');
    if (payButton) {
        payButton.innerText = `Pay ${pendingOrder.price} Securely`;
    }

    // 3. Payment Method Selection
    const paymentMethods = document.querySelectorAll('.payment-method');
    let selectedMethod = 'DuitNow QR'; // Default

    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            paymentMethods.forEach(m => {
                m.classList.remove('border-2', 'border-gaming-neon');
                m.classList.add('border', 'border-gray-700');
            });
            method.classList.remove('border', 'border-gray-700');
            method.classList.add('border-2', 'border-gaming-neon');
            selectedMethod = method.querySelector('span').innerText;
        });
    });

    // 4. Handle Pay Button Click
    if (payButton) {
        payButton.addEventListener('click', async (e) => {
            e.preventDefault();
            
            payButton.innerText = "Processing...";
            payButton.disabled = true;

            // Grab the logged-in user from memory
            const loggedInUserStr = localStorage.getItem('nexusUser');
            const loggedInUser = loggedInUserStr ? JSON.parse(loggedInUserStr) : null;
            const currentUserId = loggedInUser ? loggedInUser.id : null;

            const finalOrderData = {
                userId: currentUserId, // <--- ADDED THIS LINE
                game: pendingOrder.game,
                playerId: pendingOrder.playerId,
                item: pendingOrder.item,
                price: pendingOrder.price,
                paymentMethod: selectedMethod
            };

            console.log("Sending order to database...", finalOrderData);

            // Call the API
            const result = await createNewOrder(finalOrderData);

            if (result.success) {
                console.log("Success! Transaction ID:", result.transactionId);
                // Save to memory and redirect
                localStorage.setItem('activeTransactionId', result.transactionId);
                window.location.href = 'payment.html';
            } else {
                console.error("Server rejected order:", result.message);
                alert("Order failed: " + result.message);
                payButton.innerText = `Pay ${pendingOrder.price} Securely`;
                payButton.disabled = false;
            }
        });
    }
});