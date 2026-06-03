document.addEventListener('DOMContentLoaded', async () => {
    
    // --- 1. GET URL PARAMETER ---
    const urlParams = new URLSearchParams(window.location.search);
    const gameKey = urlParams.get('game') || 'valorant'; 
    
    // --- 2. FETCH REAL DATA FROM DATABASE ---
    // (This calls the function from api/products/getProducts.js)
    const result = await fetchGameData(gameKey);

    if (!result || !result.success) {
        alert("Error loading game. Make sure your Node.js backend is running!");
        window.location.href = 'index.html'; // Kick them back to home if game doesn't exist
        return;
    }

    const currentGame = result.game;

    // --- 3. INJECT DATA INTO HTML ---
    document.getElementById('page-game-title').innerText = currentGame.name;
    document.getElementById('page-game-publisher').innerText = currentGame.publisher + ' • Instant Delivery';
    document.getElementById('page-game-image').src = currentGame.image;
    
    // Update the ID label (e.g., changes "Riot ID" to "User ID (Zone ID)")
    const idLabels = document.querySelectorAll('label');
    if(idLabels.length > 0) idLabels[0].innerText = currentGame.idLabel;

    // Inject Packages
    const packageContainer = document.getElementById('package-container');
    packageContainer.innerHTML = ''; 

    currentGame.packages.forEach((pkg, index) => {
        // First item gets the active neon border by default
        const activeClass = index === 0 ? 'border-2 border-gaming-neon text-gaming-neon' : 'border border-gray-700 hover:border-gaming-hover';
        const titleClass = index === 0 ? 'text-gaming-neon' : '';
        const popularTag = pkg.popular ? `<div class="absolute top-0 right-0 bg-gaming-neon text-gaming-dark text-xs font-bold px-2 py-1 rounded-bl-lg">Popular</div>` : '';

        const cardHTML = `
            <div class="package-card ${activeClass} bg-gaming-dark rounded-lg p-4 cursor-pointer relative" data-item="${pkg.item}" data-price="${pkg.price}">
                ${popularTag}
                <h3 class="font-bold text-lg ${titleClass}">${pkg.item}</h3>
                <p class="text-gray-400 text-sm mt-1">${pkg.price}</p>
            </div>
        `;
        packageContainer.innerHTML += cardHTML;
    });

    // --- 4. PACKAGE SELECTION LOGIC ---
    const packageCards = document.querySelectorAll('.package-card');
    const summaryItem = document.getElementById('summary-item');
    const summaryPrice = document.getElementById('summary-price');
    const summaryTotal = document.getElementById('summary-total');
    const buyButton = document.getElementById('buy-button');
    const playerIdInput = document.getElementById('player-id');

    // Default selection is the first package in the array
    let selectedPackage = { item: currentGame.packages[0].item, price: currentGame.packages[0].price };

    // Update Game Name in summary box on the right
    const summaryGameName = document.querySelector('.lg\\:col-span-1 .space-y-3 span:nth-child(2)');
    if (summaryGameName) summaryGameName.innerText = currentGame.name; 

    summaryItem.innerText = selectedPackage.item;
    summaryPrice.innerText = selectedPackage.price;
    summaryTotal.innerText = selectedPackage.price;

    packageCards.forEach(card => {
        card.addEventListener('click', () => {
            // Reset all cards
            packageCards.forEach(c => {
                c.classList.remove('border-2', 'border-gaming-neon', 'text-gaming-neon');
                c.classList.add('border', 'border-gray-700');
                c.querySelector('h3').classList.remove('text-gaming-neon');
            });

            // Set clicked card as active
            card.classList.remove('border', 'border-gray-700');
            card.classList.add('border-2', 'border-gaming-neon');
            card.querySelector('h3').classList.add('text-gaming-neon');

            // Update Summary values
            selectedPackage.item = card.getAttribute('data-item');
            selectedPackage.price = card.getAttribute('data-price');
            
            summaryItem.innerText = selectedPackage.item;
            summaryPrice.innerText = selectedPackage.price;
            summaryTotal.innerText = selectedPackage.price;
        });
    });

    // --- 5. CHECKOUT BUTTON ---
    if (buyButton) {
        buyButton.addEventListener('click', (e) => {
            e.preventDefault();

            if (playerIdInput.value.trim() === '') {
                alert(`Please enter your ${currentGame.idLabel} before proceeding.`);
                playerIdInput.focus();
                return;
            }

            // Save order data dynamically
            const orderData = {
                game: currentGame.name,
                image: currentGame.image,
                playerId: playerIdInput.value.trim(),
                item: selectedPackage.item,
                price: selectedPackage.price
            };
            localStorage.setItem('pendingOrder', JSON.stringify(orderData));
            window.location.href = 'checkout.html';
        });
    }
});