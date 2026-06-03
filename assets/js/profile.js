document.addEventListener('DOMContentLoaded', async () => {
    
    // --- 1. SECURITY CHECK: ARE THEY LOGGED IN? ---
    const userStr = localStorage.getItem('nexusUser');
    
    // If memory is empty, kick them out to the login page!
    if (!userStr) {
        window.location.href = 'login.html';
        return;
    }

    // Parse the safe user data
    const user = JSON.parse(userStr);

    // --- 2. UPDATE PROFILE UI & FETCH LIVE WALLET ---
    document.getElementById('nav-username').innerText = user.name;
    document.getElementById('settings-name').value = user.name;
    
    // Fallback: Show local storage balance first
    document.getElementById('wallet-balance').innerText = `RM ${parseFloat(user.wallet || 0).toFixed(2)}`;

    // NEW: Fetch the true live balance from the database
    async function loadWalletBalance() {
        try {
            const response = await fetch(`http://localhost:8000/api/users/${user.id}/wallet`);
            const data = await response.json();
            
            if (data.success) {
                const walletText = document.getElementById('wallet-balance');
                if (walletText) {
                    walletText.innerText = `RM ${parseFloat(data.balance).toFixed(2)}`;
                }
                
                // Update local storage so it stays in sync
                user.wallet = data.balance;
                localStorage.setItem('nexusUser', JSON.stringify(user));
            }
        } catch (error) {
            console.error("Could not load live wallet balance:", error);
        }
    }
    
    // Trigger the live fetch!
    loadWalletBalance();


    // --- 3. HANDLE LOGOUT ---
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('nexusUser'); // Erase memory
            window.location.href = 'login.html'; // Send to login
        });
    }

    // --- 4. LOAD ORDER HISTORY (Existing logic) ---
    const tableBody = document.getElementById('order-history-body');
    // Pass the logged-in user's ID into the fetch function!
    const result = await fetchUserOrders(user.id);

    if (!result.success) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-red-500 py-4">${result.message}</td></tr>`;
        return;
    }

    const orders = result.orders;

    if (orders.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-gray-500 py-4">You have no orders yet.</td></tr>`;
        return;
    }

    tableBody.innerHTML = ''; // Clear loading spinner

    orders.forEach(order => {
        let statusBadge = '';
        if (order.status === 'PAID' || order.status === 'COMPLETED') {
            statusBadge = `<span class="bg-green-900 text-green-300 px-2 py-1 rounded text-xs font-bold">${order.status}</span>`;
        } else if (order.status === 'PENDING') {
            statusBadge = `<span class="bg-yellow-900 text-yellow-300 px-2 py-1 rounded text-xs font-bold">${order.status}</span>`;
        } else {
            statusBadge = `<span class="bg-red-900 text-red-300 px-2 py-1 rounded text-xs font-bold">${order.status}</span>`;
        }

        const date = new Date(order.created_at).toLocaleDateString('en-MY', { 
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const rowHTML = `
            <tr class="border-b border-gray-800 hover:bg-gray-800 transition">
                <td class="px-4 py-3 font-mono text-white text-xs">${order.transaction_id}</td>
                <td class="px-4 py-3">${order.game_name} - ${order.item_name}</td>
                <td class="px-4 py-3 text-xs">${date}</td>
                <td class="px-4 py-3">RM ${parseFloat(order.amount).toFixed(2)}</td>
                <td class="px-4 py-3">${statusBadge}</td>
            </tr>
        `;
        
        tableBody.innerHTML += rowHTML;
    });

    const totalOrdersBox = document.getElementById('total-orders-count');
    if (totalOrdersBox) {
        totalOrdersBox.innerText = orders.length;
    }

    // --- 5. SIDEBAR TAB NAVIGATION LOGIC ---
    const sidebarTabs = document.querySelectorAll('.sidebar-tab');
    const profileViews = document.querySelectorAll('.profile-view');

    sidebarTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // 1. Remove the active styling from ALL tabs
            sidebarTabs.forEach(t => {
                t.classList.remove('bg-gaming-neon', 'text-gaming-dark', 'font-bold');
                t.classList.add('text-gray-300', 'hover:bg-gaming-card', 'hover:text-white');
            });

            // 2. Add the active styling to the CLICKED tab
            tab.classList.remove('text-gray-300', 'hover:bg-gaming-card', 'hover:text-white');
            tab.classList.add('bg-gaming-neon', 'text-gaming-dark', 'font-bold');

            // 3. Hide ALL views
            profileViews.forEach(view => {
                view.classList.add('hidden');
                view.classList.remove('block');
            });

            // 4. Find the target view and show it
            const targetId = tab.getAttribute('data-target');
            const targetView = document.getElementById(targetId);
            if (targetView) {
                targetView.classList.remove('hidden');
                targetView.classList.add('block');
            }
        });
    });

    // --- 6. HANDLE SETTINGS SAVE ---
    const saveBtn = document.getElementById('settings-save-btn');
    
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const newName = document.getElementById('settings-name').value;
            const newPassword = document.getElementById('settings-password').value;
            const msgBox = document.getElementById('settings-message');

            saveBtn.innerText = "Saving...";

            try {
                const response = await fetch('http://localhost:8000/api/users/update', {
                    method: 'PUT', // PUT is used for updating data!
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        id: user.id, // We send their ID so the database knows WHO to update
                        name: newName, 
                        password: newPassword 
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Update the browser memory with the new name
                    const updatedUser = { ...user, name: data.user.name };
                    localStorage.setItem('nexusUser', JSON.stringify(updatedUser));
                    
                    // Instantly update the Navbar name without refreshing!
                    document.getElementById('nav-username').innerText = data.user.name;
                    
                    // Show success message
                    msgBox.innerText = data.message;
                    msgBox.className = "text-sm text-gaming-neon block mt-2";
                    document.getElementById('settings-password').value = ""; // Clear password box
                } else {
                    msgBox.innerText = data.message;
                    msgBox.className = "text-sm text-red-500 block mt-2";
                }
            } catch (err) {
                msgBox.innerText = "Server error connection failed.";
                msgBox.className = "text-sm text-red-500 block mt-2";
            }
            
            saveBtn.innerText = "Save Changes";
        });
    }

    // --- 7. SAVED GAME IDs LOGIC ---
    const savedIdsGrid = document.getElementById('saved-ids-grid');
    const addIdForm = document.getElementById('add-saved-id-form');

    // Function to fetch and draw the IDs
    async function loadSavedIds() {
        try {
            const response = await fetch(`http://localhost:8000/api/users/${user.id}/saved-ids`);
            const data = await response.json();

            if (!data.success || data.savedIds.length === 0) {
                savedIdsGrid.innerHTML = `<div class="col-span-full text-center text-gray-500 py-6 border border-gray-800 rounded border-dashed">You haven't saved any Game IDs yet.</div>`;
                return;
            }

            savedIdsGrid.innerHTML = ''; // Clear loading/empty text

            data.savedIds.forEach(item => {
                savedIdsGrid.innerHTML += `
                    <div class="bg-gaming-dark border border-gray-700 p-4 rounded-lg flex justify-between items-start group hover:border-gaming-neon transition shadow-md">
                        <div>
                            <p class="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">${item.game_name}</p>
                            <p class="text-lg font-mono text-white font-bold group-hover:text-gaming-neon transition">${item.player_id}</p>
                        </div>
                        <button onclick="deleteSavedId(${item.id})" class="text-gray-500 hover:text-red-500 transition px-2 py-1" title="Delete ID">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                `;
            });
        } catch (error) {
            savedIdsGrid.innerHTML = `<div class="col-span-full text-center text-red-500 py-6">Failed to load saved IDs.</div>`;
        }
    }

    // Load IDs as soon as the page loads
    loadSavedIds();

    // Handle Form Submission
    if (addIdForm) {
        addIdForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const gameName = document.getElementById('saved-game-name').value;
            const playerId = document.getElementById('saved-player-id').value;
            const msgBox = document.getElementById('saved-id-msg');

            try {
                const response = await fetch('http://localhost:8000/api/users/saved-ids/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: user.id, gameName, playerId })
                });

                const data = await response.json();

                if (data.success) {
                    msgBox.innerText = data.message;
                    msgBox.className = "text-sm text-gaming-neon block mt-3";
                    document.getElementById('saved-player-id').value = ''; // Clear input
                    loadSavedIds(); // Refresh the grid instantly!
                } else {
                    msgBox.innerText = data.message;
                    msgBox.className = "text-sm text-red-500 block mt-3";
                }
            } catch (error) {
                msgBox.innerText = "Server error while saving.";
                msgBox.className = "text-sm text-red-500 block mt-3";
            }
        });
    }

    // Attach global delete function to window so the inline onclick works
    window.deleteSavedId = async (recordId) => {
        if (!confirm("Are you sure you want to delete this saved ID?")) return;
        
        try {
            const response = await fetch(`http://localhost:8000/api/users/saved-ids/${recordId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            
            if (data.success) {
                loadSavedIds(); // Refresh the grid
            } else {
                alert("Failed to delete ID.");
            }
        } catch (error) {
            alert("Server connection failed.");
        }
    };

    // --- 8. WALLET RELOAD LOGIC ---
    const reloadForm = document.getElementById('reload-wallet-form');
    const reloadAmountInput = document.getElementById('reload-amount');
    const quickReloadBtns = document.querySelectorAll('.btn-quick-reload');
    const reloadMsg = document.getElementById('reload-msg');
    const submitReloadBtn = document.getElementById('btn-submit-reload');

    // Make the Quick Amount buttons work (+RM10, +RM50, etc.)
    if (quickReloadBtns) {
        quickReloadBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                reloadAmountInput.value = btn.getAttribute('data-amount');
            });
        });
    }

    // Handle Form Submission
    if (reloadForm) {
        reloadForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const amount = reloadAmountInput.value;
            const method = document.getElementById('reload-method').value;

            // Visual Loading State
            const originalBtnHtml = submitReloadBtn.innerHTML;
            submitReloadBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing via ' + method + '...';
            submitReloadBtn.disabled = true;
            submitReloadBtn.classList.add('opacity-75', 'cursor-not-allowed');
            reloadMsg.classList.add('hidden');

            try {
                // We use a fake 2-second timeout to simulate connecting to a real payment gateway
                setTimeout(async () => {
                    const response = await fetch('http://localhost:8000/api/users/reload-wallet', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            userId: user.id, // Grabs the logged-in user's ID
                            amount: amount, 
                            method: method 
                        })
                    });

                    const data = await response.json();

                    submitReloadBtn.innerHTML = originalBtnHtml;
                    submitReloadBtn.disabled = false;
                    submitReloadBtn.classList.remove('opacity-75', 'cursor-not-allowed');

                    if (data.success) {
                        // Show success message
                        reloadMsg.innerText = data.message;
                        reloadMsg.className = "text-sm text-gaming-neon block font-bold";
                        
                        // Instantly update the Wallet Balance display on the page!
                        const walletDisplay = document.getElementById('wallet-balance');
                        if (walletDisplay) {
                            walletDisplay.innerText = `RM ${parseFloat(data.newBalance).toFixed(2)}`;
                        }
                        
                        // NEW: Update local storage so the new balance sticks on refresh
                        user.wallet = data.newBalance;
                        localStorage.setItem('nexusUser', JSON.stringify(user));

                        reloadForm.reset(); // Clear the form
                    } else {
                        reloadMsg.innerText = data.message;
                        reloadMsg.className = "text-sm text-red-500 block font-bold";
                    }
                }, 2000); // End of fake 2-second delay

            } catch (error) {
                submitReloadBtn.innerHTML = originalBtnHtml;
                submitReloadBtn.disabled = false;
                submitReloadBtn.classList.remove('opacity-75', 'cursor-not-allowed');
                
                reloadMsg.innerText = "Network error. Could not connect to payment gateway.";
                reloadMsg.className = "text-sm text-red-500 block font-bold";
            }
        });
    }
});