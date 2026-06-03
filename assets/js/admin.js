// assets/js/admin.js

document.addEventListener('DOMContentLoaded', () => {
    // Only load if the admin table exists on this page
    if (document.getElementById('admin-table-body')) {
        loadAdminDashboard();
    }

    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadAdminDashboard);
    }

    // --- NEW: PRODUCT MANAGEMENT LOGIC ---
    const catalogGrid = document.getElementById('admin-catalog-grid');
    const addGameForm = document.getElementById('add-game-form');

    if (catalogGrid) {
        loadAdminCatalog();
    }

    if (addGameForm) {
        addGameForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('game-id').value.trim();
            const name = document.getElementById('game-name').value.trim();
            const publisher = document.getElementById('game-publisher').value.trim();
            const image_url = document.getElementById('game-image').value.trim();
            const id_label = document.getElementById('game-label').value.trim();
            const msgBox = document.getElementById('form-message');

            try {
                const response = await fetch('http://localhost:8000/api/games/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id, name, publisher, image_url, id_label })
                });

                const data = await response.json();

                if (data.success) {
                    msgBox.innerText = data.message;
                    msgBox.className = "text-sm text-gaming-neon block";
                    addGameForm.reset();
                    loadAdminCatalog(); // Refresh the grid instantly!
                } else {
                    msgBox.innerText = data.message;
                    msgBox.className = "text-sm text-red-500 block";
                }
            } catch (err) {
                msgBox.innerText = "Failed to connect to backend.";
                msgBox.className = "text-sm text-red-500 block";
            }
        });
    }
    // Add this right under the other 'if' statements at the top!
    if (document.getElementById('admin-users-table-body')) {
        loadAdminUsers();
    }
});

async function loadAdminDashboard() {
    const tableBody = document.getElementById('admin-table-body');
    
    try {
        const response = await fetch('http://localhost:8000/api/orders');
        const data = await response.json();

        if (!data.success) {
            tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-red-500 py-8">Failed to load orders.</td></tr>`;
            return;
        }

        const orders = data.orders;
        
        // --- 1. Calculate Stats (Only if the dashboard widgets exist!) ---
        const revenueEl = document.getElementById('admin-revenue');
        const totalOrdersEl = document.getElementById('admin-total-orders');
        const pendingEl = document.getElementById('admin-pending-orders');

        if (revenueEl && totalOrdersEl && pendingEl) {
            let totalRevenue = 0;
            let pendingCount = 0;

            orders.forEach(order => {
                if (order.status === 'PAID' || order.status === 'COMPLETED') totalRevenue += parseFloat(order.amount);
                if (order.status === 'PENDING') pendingCount++;
            });

            revenueEl.innerText = `RM ${totalRevenue.toFixed(2)}`;
            totalOrdersEl.innerText = orders.length;
            pendingEl.innerText = pendingCount;
        }

        // --- 2. Render the Table ---
        if (orders.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-gray-500 py-8">No orders in database.</td></tr>`;
            return;
        }

        tableBody.innerHTML = ''; 

        orders.forEach(order => {
            let statusBadge = '';
            if (order.status === 'PAID' || order.status === 'COMPLETED') {
                statusBadge = `<span class="bg-green-900 text-green-300 px-2 py-1 rounded text-xs font-bold">${order.status}</span>`;
            } else if (order.status === 'PENDING') {
                statusBadge = `<span class="bg-yellow-900 text-yellow-300 px-2 py-1 rounded text-xs font-bold">${order.status}</span>`;
            } else {
                statusBadge = `<span class="bg-red-900 text-red-300 px-2 py-1 rounded text-xs font-bold">${order.status}</span>`;
            }

            let actionButtons = '';
            if (order.status === 'PENDING') {
                actionButtons = `
                    <button onclick="updateOrderStatus('${order.transaction_id}', 'COMPLETED')" class="bg-gaming-neon text-gaming-dark hover:bg-gaming-hover px-3 py-1 rounded text-xs font-bold transition">Approve</button>
                    <button onclick="updateOrderStatus('${order.transaction_id}', 'FAILED')" class="bg-gray-700 text-white hover:bg-red-600 px-3 py-1 rounded text-xs font-bold transition ml-1"><i class="fa-solid fa-xmark"></i></button>
                `;
            } else {
                actionButtons = `<span class="text-gray-600 text-xs italic">No actions</span>`;
            }

            const row = `
                <tr class="hover:bg-gray-800 transition">
                    <td class="px-6 py-4 font-mono text-xs text-white">${order.transaction_id}</td>
                    <td class="px-6 py-4 text-xs text-gray-400">${order.player_id}</td>
                    <td class="px-6 py-4 font-bold">${order.game_name}</td>
                    <td class="px-6 py-4 text-gaming-neon font-mono">RM ${parseFloat(order.amount).toFixed(2)}</td>
                    <td class="px-6 py-4">${statusBadge}</td>
                    <td class="px-6 py-4 text-right">${actionButtons}</td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });

    } catch (error) {
        if (tableBody) tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-red-500 py-8">Server connection lost.</td></tr>`;
    }
}

window.updateOrderStatus = async (transactionId, newStatus) => {
    if (!confirm(`Are you sure you want to mark ${transactionId} as ${newStatus}?`)) return;

    try {
        const response = await fetch('http://localhost:8000/api/orders/update-status', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transactionId, status: newStatus })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadAdminDashboard();
        } else {
            alert('Failed: ' + data.message);
        }
    } catch (error) {
        alert('Server error while updating.');
    }
    
};
// Function to load games catalog inside the admin panel
async function loadAdminCatalog() {
    const grid = document.getElementById('admin-catalog-grid');
    if (!grid) return;

    try {
        const response = await fetch('http://localhost:8000/api/games');
        const data = await response.json();

        if (!data.success || data.games.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center text-gray-500 py-6">No games found in inventory.</div>`;
            return;
        }

        grid.innerHTML = ''; // Clear loading state

        data.games.forEach(game => {
            grid.innerHTML += `
                <div class="bg-gaming-dark border border-gray-700 rounded-lg p-4 flex items-center gap-4 shadow-md">
                    <img src="../${game.image_url}" alt="${game.name}" class="w-12 h-12 rounded object-cover border border-gray-600 bg-gaming-card">
                    <div class="flex-1 min-w-0">
                        <h4 class="font-bold text-sm truncate text-white">${game.name}</h4>
                        <p class="text-xs text-gray-400 truncate">${game.publisher}</p>
                        <p class="text-[10px] text-gaming-admin font-mono mt-1">${game.id_label}</p>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        grid.innerHTML = `<div class="col-span-full text-center text-red-500 py-6">Failed to refresh inventory tracking.</div>`;
    }
}
// --- NEW: USER MANAGEMENT LOGIC ---
async function loadAdminUsers() {
    const tableBody = document.getElementById('admin-users-table-body');
    const totalUsersEl = document.getElementById('admin-total-users');
    const totalWalletsEl = document.getElementById('admin-total-wallets');
    
    if (!tableBody) return;

    try {
        const response = await fetch('http://localhost:8000/api/users');
        const data = await response.json();

        if (!data.success || data.users.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-gray-500 py-8">No registered users found.</td></tr>`;
            return;
        }

        // Calculate stats
        let totalWallets = 0;
        data.users.forEach(user => {
            totalWallets += parseFloat(user.wallet_balance);
        });

        // Update top widgets
        if (totalUsersEl) totalUsersEl.innerText = data.users.length;
        if (totalWalletsEl) totalWalletsEl.innerText = `RM ${totalWallets.toFixed(2)}`;

        // Clear loading state
        tableBody.innerHTML = '';

        // Draw rows
        data.users.forEach(user => {
            const initial = user.name.charAt(0).toUpperCase();
            const joinDate = new Date(user.created_at).toLocaleDateString('en-MY', { year: 'numeric', month: 'short', day: 'numeric' });

            tableBody.innerHTML += `
                <tr class="hover:bg-gray-800 transition">
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-gaming-dark border border-gaming-admin flex items-center justify-center text-gaming-admin font-bold text-xs">
                                ${initial}
                            </div>
                            <span class="font-bold text-white">${user.name}</span>
                        </div>
                    </td>
                    <td class="px-6 py-4 text-gray-400">${user.email}</td>
                    <td class="px-6 py-4 text-xs text-gray-500">${joinDate}</td>
                    <td class="px-6 py-4 text-gaming-neon font-mono font-bold">RM ${parseFloat(user.wallet_balance).toFixed(2)}</td>
                    <td class="px-6 py-4 text-right">
                        <button class="text-blue-400 hover:text-blue-300 transition text-xs font-bold mr-3"><i class="fa-solid fa-pen-to-square"></i> Edit</button>
                        <button class="text-red-500 hover:text-red-400 transition text-xs font-bold"><i class="fa-solid fa-ban"></i> Ban</button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-red-500 py-8">Failed to connect to database.</td></tr>`;
    }
}