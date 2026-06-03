// assets/js/admin-payments.js

document.addEventListener('DOMContentLoaded', async () => {
    const tableBody = document.getElementById('payments-table-body');
    
    // Receipt Modal Elements
    const receiptModal = document.getElementById('receipt-modal');
    const receiptCard = document.getElementById('receipt-card');
    const closeBtn = document.getElementById('close-receipt-btn');

    try {
        // 1. Fetch live payment data
        const response = await fetch('http://localhost:8000/api/admin/payments');
        const data = await response.json();

        if (data.success) {
            if (data.payments.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-gray-500">No payment logs found in the database.</td></tr>`;
                return;
            }

            tableBody.innerHTML = ''; // Clear the loading spinner

            // 2. Loop through every payment and draw a row
            data.payments.forEach(payment => {
                
                // Format the Date beautifully
                const dateObj = new Date(payment.created_at);
                const dateStr = dateObj.toLocaleDateString('en-MY', { 
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                });

                // Set the Status Badge Color
                let statusBadge = '';
                if (payment.status === 'COMPLETED' || payment.status === 'PAID') {
                    statusBadge = `<span class="bg-green-900/50 text-green-400 border border-green-800 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Cleared</span>`;
                } else if (payment.status === 'PENDING') {
                    statusBadge = `<span class="bg-yellow-900/50 text-yellow-400 border border-yellow-800 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Pending</span>`;
                } else {
                    statusBadge = `<span class="bg-red-900/50 text-red-400 border border-red-800 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">${payment.status}</span>`;
                }

                // Set the Payment Method Text Color dynamically
                let methodColor = 'text-gray-400';
                const method = (payment.payment_method || '').toLowerCase();
                
                if (method.includes('duitnow')) methodColor = 'text-pink-400';
                else if (method.includes('tng') || method.includes('touch')) methodColor = 'text-blue-400';
                else if (method.includes('fpx') || method.includes('bank')) methodColor = 'text-green-400';
                else if (method.includes('grab')) methodColor = 'text-green-500';

                // Safely format the amount
                const formattedAmount = `RM ${parseFloat(payment.amount).toFixed(2)}`;

                // Build the HTML Row
                // Notice the onclick function attached to the button!
                const rowHTML = `
                    <tr class="hover:bg-gray-800/50 transition">
                        <td class="px-6 py-4 font-mono text-xs text-white">${payment.transaction_id}</td>
                        <td class="px-6 py-4 text-xs text-gray-400">${dateStr}</td>
                        <td class="px-6 py-4 font-bold ${methodColor}">${payment.payment_method || 'Unknown Method'}</td>
                        <td class="px-6 py-4 font-mono text-gray-200">${formattedAmount}</td>
                        <td class="px-6 py-4">${statusBadge}</td>
                        <td class="px-6 py-4 text-right">
                            <button onclick="viewReceipt('${payment.transaction_id}', '${dateStr}', '${payment.payment_method || 'Unknown'}', '${formattedAmount}', '${payment.status}')" class="text-gaming-admin hover:text-white transition text-xs font-bold border border-gaming-admin hover:bg-gaming-admin px-3 py-1.5 rounded">
                                <i class="fa-solid fa-file-invoice mr-1"></i> View
                            </button>
                        </td>
                    </tr>
                `;
                
                tableBody.innerHTML += rowHTML;
            });

        } else {
            tableBody.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-red-500">Failed to load payments.</td></tr>`;
        }
    } catch (error) {
        console.error('Error fetching payments:', error);
        tableBody.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-red-500">Server connection failed.</td></tr>`;
    }

    // --- RECEIPT MODAL LOGIC ---
    
    // Function to open and populate the receipt
    window.viewReceipt = (txnId, date, method, amount, status) => {
        // Populate data
        document.getElementById('receipt-txnid').innerText = txnId;
        document.getElementById('receipt-date').innerText = date;
        document.getElementById('receipt-method').innerText = method;
        document.getElementById('receipt-amount').innerText = amount;
        
        // Color code the status text based on payment status
        const statusEl = document.getElementById('receipt-status');
        statusEl.innerText = `Status: ${status}`;
        if(status === 'PENDING') statusEl.className = "text-yellow-400 text-sm font-bold tracking-wider";
        else if (status === 'COMPLETED' || status === 'PAID') statusEl.className = "text-green-400 text-sm font-bold tracking-wider";
        else statusEl.className = "text-red-400 text-sm font-bold tracking-wider";

        // Show Modal (Fade In)
        receiptModal.classList.remove('hidden');
        setTimeout(() => {
            receiptModal.classList.remove('opacity-0');
            receiptCard.classList.remove('scale-95');
            receiptCard.classList.add('scale-100');
        }, 10);
    };

    // Close Modal Logic (Clicking X or clicking outside the card)
    const closeModal = () => {
        receiptModal.classList.add('opacity-0');
        receiptCard.classList.remove('scale-100');
        receiptCard.classList.add('scale-95');
        setTimeout(() => {
            receiptModal.classList.add('hidden');
        }, 300); // Wait for fade-out animation to finish
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    
    if (receiptModal) {
        receiptModal.addEventListener('click', (e) => {
            if (e.target === receiptModal) closeModal();
        });
    }

    // Print Button Logic (Optional Bonus Feature!)
    const printBtn = document.getElementById('print-receipt-btn');
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }
});