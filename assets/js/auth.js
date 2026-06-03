// assets/js/auth.js

document.addEventListener('DOMContentLoaded', () => {
    
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    // --- HANDLE LOGIN ---
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const errorBox = document.getElementById('login-error');

            try {
                const response = await fetch('http://localhost:8000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (data.success) {
                    // Save user to browser memory so they stay logged in!
                    localStorage.setItem('nexusUser', JSON.stringify(data.user));
                    window.location.href = 'profile.html'; // Send them to dashboard
                } else {
                    errorBox.innerText = data.message;
                    errorBox.classList.remove('hidden');
                }
            } catch (err) {
                errorBox.innerText = "Server connection failed.";
                errorBox.classList.remove('hidden');
            }
        });
    }

    // --- HANDLE REGISTRATION ---
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const errorBox = document.getElementById('reg-error');

            try {
                const response = await fetch('http://localhost:8000/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });

                const data = await response.json();

                if (data.success) {
                    alert("Account created successfully! Please login.");
                    window.location.href = 'login.html';
                } else {
                    errorBox.innerText = data.message;
                    errorBox.classList.remove('hidden');
                }
            } catch (err) {
                errorBox.innerText = "Server connection failed.";
                errorBox.classList.remove('hidden');
            }
        });
    }
});