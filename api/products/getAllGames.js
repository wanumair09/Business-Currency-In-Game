// api/products/getAllGames.js

async function fetchGameCatalog() {
    try {
        const response = await fetch('http://localhost:8000/api/games', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        return data; // Returns { success: true, games: [...] }
        
    } catch (error) {
        console.error('Catalog Fetch Error:', error);
        return { success: false, message: 'Could not connect to the server.' };
    }
}