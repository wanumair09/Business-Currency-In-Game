// api/auth/logout.js

/**
 * Clears the user's session and redirects to the homepage.
 */
function logoutUser() {
    // Remove sensitive data from local storage
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    
    // Optional: Clear any pending orders for security
    localStorage.removeItem('pendingOrder');

    // Redirect to home
    window.location.href = 'index.html';
}

// Attach logout function to any button with the ID 'logout-btn'
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logoutUser();
        });
    }
});