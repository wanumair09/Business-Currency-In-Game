// assets/js/admin-analytics.js

document.addEventListener('DOMContentLoaded', async () => {
    
    // UI Elements
    const statRevenue = document.getElementById('stat-revenue');
    const statOrders = document.getElementById('stat-orders');
    const statPending = document.getElementById('stat-pending');
    const statAvgOrder = document.getElementById('stat-avg-order');

    try {
        // 1. Fetch live data from backend
        const response = await fetch('http://localhost:8000/api/admin/analytics');
        const data = await response.json();

        if (data.success) {
            
            // 2. Update Top Number Cards
            const revNum = parseFloat(data.totalRevenue);
            const ordNum = parseInt(data.totalOrders);
            
            statRevenue.innerText = `RM ${revNum.toFixed(2)}`;
            statOrders.innerText = ordNum;
            statPending.innerText = data.pendingOrders;

            // Calculate Avg Order Value (avoid dividing by zero)
            if (ordNum > 0) {
                const avg = revNum / ordNum;
                statAvgOrder.innerText = `RM ${avg.toFixed(2)}`;
            } else {
                statAvgOrder.innerText = `RM 0.00`;
            }

            // 3. Prepare data for the charts
            const gameNames = data.gameStats.map(stat => stat.game_name);
            const gameRevenues = data.gameStats.map(stat => parseFloat(stat.revenue));
            const gameCounts = data.gameStats.map(stat => stat.count);

            // Set global Chart.js text color to white for dark mode
            Chart.defaults.color = '#9ca3af'; 

            // --- CHART 1: REVENUE BY GAME (BAR CHART) ---
            const ctxRev = document.getElementById('gameRevenueChart').getContext('2d');
            new Chart(ctxRev, {
                type: 'bar',
                data: {
                    labels: gameNames,
                    datasets: [{
                        label: 'Revenue (RM)',
                        data: gameRevenues,
                        backgroundColor: '#8b5cf6', // gaming-admin purple
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { color: '#374151' } },
                        x: { grid: { display: false } }
                    }
                }
            });

            // --- CHART 2: ORDERS VOLUME (DOUGHNUT CHART) ---
            const ctxVol = document.getElementById('gameVolumeChart').getContext('2d');
            new Chart(ctxVol, {
                type: 'doughnut',
                data: {
                    labels: gameNames,
                    datasets: [{
                        label: 'Total Orders',
                        data: gameCounts,
                        backgroundColor: [
                            '#3b82f6', // Blue
                            '#f59e0b', // Yellow
                            '#ec4899', // Pink
                            '#8b5cf6', // Admin Purple
                            '#10b981'  // Green
                        ],
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                    cutout: '70%'
                }
            });

        } else {
            console.error("Failed to load analytics data.");
        }
    } catch (error) {
        console.error("Analytics fetch error:", error);
    }
});