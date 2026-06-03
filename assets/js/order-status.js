// assets/js/order-status.js

document.addEventListener('DOMContentLoaded', () => {
    const trackForm = document.getElementById('track-form');
    const trackInput = document.getElementById('track-input');
    const errorBox = document.getElementById('track-error');
    const statusView = document.getElementById('live-status-view');

    // Auto-search if the URL has a parameter (e.g. order-status.html?txn=TXN-123)
    const urlParams = new URLSearchParams(window.location.search);
    const urlTxn = urlParams.get('txn');
    if (urlTxn) {
        trackInput.value = urlTxn;
        fetchOrderData(urlTxn);
    }

    // Manual Form Submit
    trackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const txnId = trackInput.value.trim().toUpperCase();
        if (txnId) fetchOrderData(txnId);
    });

    async function fetchOrderData(txnId) {
        // Reset UI
        errorBox.classList.add('hidden');
        statusView.classList.add('hidden');
        
        // Show loading state on button
        const btn = trackForm.querySelector('button');
        const originalBtnText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>';
        btn.disabled = true;

        try {
            const response = await fetch(`http://localhost:8000/api/orders/track/${txnId}`);
            const data = await response.json();

            // Fake 1-second delay for realistic "Searching database..." feel
            setTimeout(() => {
                btn.innerHTML = originalBtnText;
                btn.disabled = false;

                if (!data.success) {
                    errorBox.innerText = "Transaction ID not found. Please check your spelling.";
                    errorBox.classList.remove('hidden');
                    return;
                }

                updateTrackingUI(data.order);
            }, 1000);

        } catch (error) {
            btn.innerHTML = originalBtnText;
            btn.disabled = false;
            errorBox.innerText = "Network error. Please try again.";
            errorBox.classList.remove('hidden');
        }
    }

    function updateTrackingUI(order) {
        // 1. Fill in the Order Details
        document.getElementById('display-txn').innerText = order.transaction_id;
        document.getElementById('display-game').innerText = order.game_name;
        document.getElementById('display-item').innerText = order.item_name;

        // 2. Control the Timeline Progress Bar
        const progressLine = document.getElementById('timeline-progress');
        
        // Step 2 & 3 Elements
        const s2Icon = document.getElementById('step-2-icon');
        const s2Title = document.getElementById('step-2-title');
        const s2Desc = document.getElementById('step-2-desc');
        
        const s3Icon = document.getElementById('step-3-icon');
        const s3Title = document.getElementById('step-3-title');
        const s3Desc = document.getElementById('step-3-desc');

        // Show the view
        statusView.classList.remove('hidden');

        // Wait a tiny bit for the view to render, then animate the progress bar!
        setTimeout(() => {
            if (order.status === 'PENDING') {
                // Animate line to the middle
                progressLine.style.height = '50%'; 
                
                // Light up Step 2
                s2Icon.className = "w-12 h-12 rounded-full bg-gaming-dark border-2 border-gaming-neon text-gaming-neon flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse";
                s2Title.className = "font-bold text-gaming-neon text-lg";
                s2Desc.className = "text-sm text-gray-300 mt-1";
                s2Desc.innerText = "We are currently verifying your payment...";

                // Keep Step 3 grey
                s3Icon.className = "w-12 h-12 rounded-full bg-gray-800 border-2 border-gray-600 text-gray-500 flex items-center justify-center shrink-0";
                s3Title.className = "font-bold text-gray-500 text-lg";
                s3Desc.innerText = "Waiting for verification.";

            } else if (order.status === 'COMPLETED' || order.status === 'PAID') {
                // Animate line all the way to the bottom
                progressLine.style.height = '100%';

                // Light up Step 2 (Solid, not pulsing)
                s2Icon.className = "w-12 h-12 rounded-full bg-gaming-neon text-gaming-dark flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.5)]";
                s2Title.className = "font-bold text-white text-lg";
                s2Desc.className = "text-sm text-gray-400 mt-1";
                s2Desc.innerText = "Payment verified successfully.";

                // Light up Step 3
                s3Icon.className = "w-12 h-12 rounded-full bg-gaming-neon text-gaming-dark flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.5)]";
                s3Title.className = "font-bold text-gaming-neon text-lg";
                s3Desc.className = "text-sm text-gray-300 mt-1";
                s3Desc.innerText = `Top-up delivered to Player ID: ${order.player_id}`;
            }
        }, 100); 
    }
});