document.addEventListener('DOMContentLoaded', () => {
    const timerEl = document.getElementById('timer');
    const statusText = document.getElementById('payment-status');
    let timeLeft = 300; // 5 minutes in seconds

    // --- Countdown Timer Logic ---
    if (timerEl) {
        const countdown = setInterval(() => {
            if (timeLeft <= 0) {
                // Timer hit zero
                clearInterval(countdown);
                timerEl.textContent = "00:00";
                
                // Change timer color to red
                timerEl.classList.remove('text-gaming-neon');
                timerEl.classList.add('text-red-500');

                // Update status text
                if(statusText) {
                    statusText.innerHTML = '<i class="fa-solid fa-circle-xmark text-red-500 mr-1"></i> QR Code Expired. Please refresh to try again.';
                }
                return;
            }

            timeLeft--;
            
            // Format time as MM:SS
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    // --- Simulate Backend Polling for Payment Success ---
    // In a real app, this would be a WebSocket or API polling your database.
    // For the prototype, we will wait 8 seconds, then pretend the payment was successful.
    setTimeout(() => {
        // Only succeed if the timer hasn't expired
        if(timeLeft > 0 && statusText) {
            
            // Update status text to success
            statusText.innerHTML = '<i class="fa-solid fa-circle-check text-gaming-neon mr-1"></i> Payment Received! Redirecting...';

            // Wait 1.5 seconds so the user can read the success message, then redirect
            setTimeout(() => {
                window.location.href = 'order-status.html';
            }, 1500);
        }
    }, 8000); // 8000 milliseconds = 8 seconds
});