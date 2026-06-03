// assets/js/navbar.js

document.addEventListener('DOMContentLoaded', () => {
    
    const authSection = document.getElementById('nav-auth-section');
    const userStr = localStorage.getItem('nexusUser');

    // If the user is logged in AND the navbar section exists on this page
    if (userStr && authSection) {
        
        const user = JSON.parse(userStr);
        
        // Grab the first letter of their name for the Avatar (e.g., "John" -> "J")
        const initial = user.name.charAt(0).toUpperCase();
        
        // Make sure wallet balance is a number
        const balance = parseFloat(user.wallet || 0).toFixed(2);

        // Overwrite the Login/Signup buttons with the Profile Picture & Balance
        authSection.innerHTML = `
            <a href="profile.html" class="flex items-center gap-3 group cursor-pointer">
                <div class="text-right hidden lg:block">
                    <p class="text-sm font-bold text-white group-hover:text-gaming-neon transition">${user.name}</p>
                    <p class="text-xs text-gaming-neon">RM ${balance}</p>
                </div>
                <div class="w-10 h-10 rounded-full bg-gaming-dark border-2 border-gaming-neon flex items-center justify-center text-gaming-neon font-bold text-lg group-hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all">
                    ${initial}
                </div>
            </a>
        `;
    }
});