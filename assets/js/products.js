document.addEventListener('DOMContentLoaded', () => {
    const packageCards = document.querySelectorAll('.package-card');
    const summaryItem = document.getElementById('summary-item');
    const summaryPrice = document.getElementById('summary-price');
    const summaryTotal = document.getElementById('summary-total');
    const buyButton = document.getElementById('buy-button');
    const playerIdInput = document.getElementById('player-id');

    // Default selection
    let selectedPackage = { item: '1050 VP', price: 'RM 39.90' };

    // Handle clicking different packages
    packageCards.forEach(card => {
        card.addEventListener('click', () => {
            // 1. Reset all cards to gray border
            packageCards.forEach(c => {
                c.classList.remove('border-2', 'border-gaming-neon');
                c.classList.add('border', 'border-gray-700');
                c.querySelector('h3').classList.remove('text-gaming-neon');
            });

            // 2. Make clicked card neon green
            card.classList.remove('border', 'border-gray-700');
            card.classList.add('border-2', 'border-gaming-neon');
            card.querySelector('h3').classList.add('text-gaming-neon');

            // 3. Get item name and price
            const itemName = card.querySelector('h3').innerText;
            const itemPrice = card.querySelector('p').innerText;

            // 4. Update the summary box on the right
            summaryItem.innerText = itemName;
            summaryPrice.innerText = itemPrice;
            summaryTotal.innerText = itemPrice;

            // 5. Save selection to variable
            selectedPackage = { item: itemName, price: itemPrice };
        });
    });

    // Handle clicking "Buy Now"
    if (buyButton) {
        buyButton.addEventListener('click', (e) => {
            e.preventDefault(); // Stop default link behavior

            if (playerIdInput.value.trim() === '') {
                alert('Please enter your Riot ID before proceeding.');
                playerIdInput.focus();
                return;
            }

            // Save the data so checkout.html can read it
            const orderData = {
                game: 'Valorant',
                playerId: playerIdInput.value.trim(),
                item: selectedPackage.item,
                price: selectedPackage.price
            };
            localStorage.setItem('pendingOrder', JSON.stringify(orderData));

            // Move to checkout page
            window.location.href = 'checkout.html';
        });
    }
});