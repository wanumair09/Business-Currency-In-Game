document.addEventListener('DOMContentLoaded', async () => {
    
    // 1. Grab the active transaction ID we saved during checkout
    const activeTxnId = localStorage.getItem('activeTransactionId');

    if (!activeTxnId) {
        alert("No active payment found.");
        window.location.href = 'index.html';
        return;
    }

    // 2. Fetch the real details from the MySQL backend
    const result = await fetchQrDetails(activeTxnId);

    if (!result.success) {
        alert("Error loading payment: " + result.message);
        window.location.href = 'index.html';
        return;
    }

    const { order, qrString } = result;

    // 3. Inject the real data into the HTML
    document.getElementById('display-amount').innerText = `RM ${order.amount}`;
    document.getElementById('display-txnid').innerText = `TXN ID: ${order.transactionId}`;
    
    const methodDisplay = document.querySelector('h2.text-2xl');
    if (methodDisplay) methodDisplay.innerText = `Scan with ${order.method}`;

    // 4. Draw the actual QR Code
    const qrContainer = document.getElementById('qrcode-container');
    qrContainer.innerHTML = ''; 
    
    new QRCode(qrContainer, {
        text: qrString,
        width: 200,
        height: 200,
        colorDark : "#0f172a",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
    });

    // 5. Start the countdown timer
    let timeLeft = 300; // 5 minutes
    const timerDisplay = document.getElementById('timer');
    const statusText = document.getElementById('status-text');

    const countdown = setInterval(() => {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.innerText = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        if (timeLeft <= 0) {
            clearInterval(countdown);
            statusText.innerHTML = '<i class="fa-solid fa-circle-xmark text-red-500 mr-1"></i> QR Code Expired';
            qrContainer.style.opacity = '0.2'; 
        }
    }, 1000);

    // --- 6. REAL-TIME PAYMENT POLLING (THE NEW MAGIC) ---
    let isPaid = false;

    const paymentChecker = setInterval(async () => {
        // Stop checking if the timer ran out or if they already paid
        if (timeLeft <= 0 || isPaid) {
            clearInterval(paymentChecker);
            return;
        }

        // Call the API to check the database status
        const statusResult = await checkPaymentStatus(activeTxnId);

        if (statusResult.success && statusResult.status === 'PAID') {
            isPaid = true;
            clearInterval(paymentChecker); // Stop asking the server
            clearInterval(countdown); // Stop the timer
            
            // Update the UI to show success
            statusText.innerHTML = '<i class="fa-solid fa-circle-check text-gaming-neon mr-1"></i> Payment Verified! Redirecting...';
            statusText.classList.remove('text-gray-500');
            statusText.classList.add('text-gaming-neon', 'font-bold', 'text-lg');
            
            // Redirect to home after 2 seconds
            setTimeout(() => {
                localStorage.removeItem('activeTransactionId'); // Clear the memory
                window.location.href = 'index.html'; 
            }, 2000);
        }
    }, 3000); // 3000ms = 3 seconds
    const paymentContainer = document.getElementById('payment-complete-container');
    const completeBtn = document.getElementById('btn-payment-complete');

    if (paymentContainer && completeBtn) {
        
        // Change to 60000 for a full 1-minute delay. 
        // Keeping it at 3000 (3 seconds) right now so you can test it easily!
        const delayInMilliseconds = 3000; 
        
        // 1. Remove the 'hidden' class and add the fade-in animation
        setTimeout(() => {
            paymentContainer.classList.remove('hidden');
            paymentContainer.classList.add('animate-fade-in');
        }, delayInMilliseconds);

        // 2. Button Click Action
        // 2. Button Click Action -> Show Receipt
        completeBtn.addEventListener('click', () => {
            // Visual loading state
            completeBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Verifying...';
            completeBtn.disabled = true;
            completeBtn.classList.add('opacity-75', 'cursor-not-allowed');

            // Simulate verification delay, then show the receipt modal
            setTimeout(() => {
                const receiptModal = document.getElementById('receipt-modal');
                const receiptCard = document.getElementById('receipt-card');
                
                // Copy the data into the receipt
                document.getElementById('receipt-txnid').innerText = document.getElementById('display-txnid').innerText;
                document.getElementById('receipt-amount').innerText = document.getElementById('display-amount').innerText;
                
                // Grab the current date and time
                const now = new Date();
                document.getElementById('receipt-date').innerText = now.toLocaleString('en-MY', { dateStyle: 'short', timeStyle: 'short' });

                // Fade the modal in smoothly
                receiptModal.classList.remove('hidden');
                
                // Tiny delay to allow CSS transitions to trigger
                setTimeout(() => {
                    receiptModal.classList.remove('opacity-0');
                    receiptCard.classList.remove('scale-95');
                    receiptCard.classList.add('scale-100');
                }, 10);

            }, 2000); // 2 seconds of fake "loading"
        });
    }
});