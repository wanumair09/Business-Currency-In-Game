// assets/js/games.js

document.addEventListener('DOMContentLoaded', async () => {
    
    const gamesGrid = document.getElementById('games-grid');

    // 1. Fetch the games from the database
    const result = await fetchGameCatalog();

    if (!result.success) {
        gamesGrid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fa-solid fa-triangle-exclamation text-red-500 text-4xl mb-3"></i>
                <p class="text-red-400">${result.message}</p>
            </div>`;
        return;
    }

    let games = result.games;

    if (games.length === 0) {
        gamesGrid.innerHTML = `
            <div class="col-span-full text-center py-12 text-gray-400">
                <p>No games found in the database.</p>
            </div>`;
        return;
    }

    // --- NEW: Search Filtering Logic ---
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search'); // Grabs the word from the URL

    if (searchQuery) {
        // Filter the games list
        games = games.filter(game => 
            game.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        
        // Update the main header so the user knows they are viewing search results
        const pageHeader = document.querySelector('h1');
        if (pageHeader) {
            pageHeader.innerHTML = `Results for "<span class="text-gaming-neon">${searchQuery}</span>"`;
        }
    }
    // -----------------------------------

    // 2. Clear out the loading spinner
    gamesGrid.innerHTML = '';

    // --- NEW: Handle empty search results ---
    if (games.length === 0) {
        gamesGrid.innerHTML = `
            <div class="col-span-full text-center py-16 text-gray-400 border border-gray-800 rounded-xl border-dashed">
                <i class="fa-solid fa-magnifying-glass text-3xl mb-3 opacity-50"></i>
                <p>No games found matching "${searchQuery}".</p>
                <a href="games.html" class="inline-block mt-4 bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700 transition text-sm font-bold">View All Games</a>
            </div>`;
        return;
    }
    // ----------------------------------------

    // 3. Draw a card for every single game (or the filtered games)
    games.forEach(game => {
        // We use an <a> tag so the whole card is clickable
        // It passes the game ID in the URL, e.g., products.html?game=mlbb
        const cardHTML = `
            <a href="products.html?game=${game.id}" class="bg-gaming-card border border-gray-800 rounded-xl p-6 hover:border-gaming-neon transition block group shadow-lg flex flex-col items-center">
                <img src="${game.image_url}" alt="${game.name}" class="w-24 h-24 object-contain rounded-lg mb-4 group-hover:scale-110 transition duration-300 drop-shadow-md">
                <h3 class="text-center font-bold text-lg group-hover:text-gaming-neon transition">${game.name}</h3>
                <p class="text-center text-gray-500 text-xs mt-1">${game.publisher}</p>
            </a>
        `;
        
        gamesGrid.innerHTML += cardHTML;
    });
});