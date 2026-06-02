// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    
    // --- Mobile Menu Toggle ---
    const mobileMenuBtn = document.querySelector('.fa-bars')?.parentElement;
    const desktopMenu = document.querySelector('.hidden.md\\:block'); // The desktop nav links
    
    if (mobileMenuBtn && desktopMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            // For a production app, you'd typically toggle a mobile drawer here.
            // This is a simple toggle simulation.
            desktopMenu.classList.toggle('hidden');
            desktopMenu.classList.toggle('absolute');
            desktopMenu.classList.toggle('top-16');
            desktopMenu.classList.toggle('left-0');
            desktopMenu.classList.toggle('w-full');
            desktopMenu.classList.toggle('bg-gaming-card');
            desktopMenu.classList.toggle('p-4');
            desktopMenu.classList.toggle('z-50');
            desktopMenu.classList.toggle('flex');
            desktopMenu.classList.toggle('flex-col');
        });
    }

    // --- Apply fade-in animation to all main elements ---
    const mainContent = document.querySelector('main');
    if (mainContent) {
        mainContent.classList.add('fade-in-up');
    }
});