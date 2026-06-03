// api/products/getProducts.js

/**
 * Fetches the details and packages for a specific game from the database.
 * @param {string} gameId - The ID of the game (e.g., 'mlbb', 'valorant')
 * @returns {Object} - The game data and its packages
 */
async function fetchGameData(gameId) {
    try {
        const response = await fetch(`http://localhost:8000/api/games/${gameId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to load game data.');
        }

        return data; // Returns { success: true, game: {...} }
    } catch (error) {
        console.error('Product Fetch Error:', error);
        return { success: false, message: error.message };
    }
}