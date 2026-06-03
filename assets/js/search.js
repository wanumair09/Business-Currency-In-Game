// assets/js/search.js

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('home-search-input');
    const searchBtn = document.getElementById('home-search-btn');

    if (searchInput && searchBtn) {
        
        // Function to grab the text and redirect
        const executeSearch = () => {
            const query = searchInput.value.trim().toLowerCase();
            if (query) {
                // Send the user to games.html with the search word attached to the URL
                window.location.href = `games.html?search=${encodeURIComponent(query)}`;
            }
        };

        // Listen for mouse click
        searchBtn.addEventListener('click', executeSearch);

        // Listen for the "Enter" key
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); // Stop the page from refreshing
                executeSearch();
            }
        });
    }
});