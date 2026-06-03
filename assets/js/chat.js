// assets/js/chat.js

document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('toggle-chat');
    const closeBtn = document.getElementById('close-chat');
    const chatWindow = document.getElementById('chat-window');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const messagesArea = document.getElementById('chat-messages');

    // 1. Open/Close Chat Logic
    // 1. Open/Close Chat Logic
    function toggleChat() {
        if (chatWindow.classList.contains('hidden')) {
            // Open: Remove hidden, and explicitly add flex!
            chatWindow.classList.remove('hidden');
            chatWindow.classList.add('flex');
            
            // Small delay for animation
            setTimeout(() => {
                chatWindow.classList.remove('translate-y-4', 'opacity-0');
                chatInput.focus();
            }, 10);
        } else {
            // Close
            chatWindow.classList.add('translate-y-4', 'opacity-0');
            setTimeout(() => {
                chatWindow.classList.add('hidden');
                chatWindow.classList.remove('flex'); // Remove flex when hiding
            }, 300);
        }
    }

    if (toggleBtn) toggleBtn.addEventListener('click', toggleChat);
    if (closeBtn) closeBtn.addEventListener('click', toggleChat);

    // 2. Add Message to UI Function
    function appendMessage(text, isUser = false) {
        let msgHTML = '';
        
        if (isUser) {
            // User Message (Align Right, Neon styling)
            msgHTML = `
                <div class="flex gap-3 justify-end animate-[fadeIn_0.3s_ease-in-out]">
                    <div class="bg-gaming-neon text-gaming-dark p-3 rounded-xl rounded-tr-none shadow-md max-w-[80%] font-medium">
                        ${text}
                    </div>
                </div>
            `;
        } else {
            // Bot Message (Align Left, Dark styling)
            msgHTML = `
                <div class="flex gap-3 animate-[fadeIn_0.3s_ease-in-out]">
                    <div class="w-8 h-8 rounded-full bg-gaming-neon text-gaming-dark flex items-center justify-center shrink-0 shadow-lg"><i class="fa-solid fa-robot text-sm"></i></div>
                    <div class="bg-gray-800 text-gray-200 p-3 rounded-xl rounded-tl-none shadow-md border border-gray-700 leading-relaxed max-w-[80%]">
                        ${text}
                    </div>
                </div>
            `;
        }

        messagesArea.innerHTML += msgHTML;
        // Auto-scroll to bottom
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    // 3. Handle Form Submission
    // 3. Centralized Send Message Function
    async function processMessage(message) {
        if (!message) return;

        // Display user message instantly
        appendMessage(message, true);
        chatInput.value = ''; // Clear input box if they typed it

        // Display a temporary "typing..." indicator
        const typingId = "typing-" + Date.now();
        messagesArea.innerHTML += `
            <div id="${typingId}" class="flex gap-3 animate-[fadeIn_0.3s_ease-in-out]">
                <div class="w-8 h-8 rounded-full bg-gaming-neon text-gaming-dark flex items-center justify-center shrink-0"><i class="fa-solid fa-robot text-sm"></i></div>
                <div class="bg-gray-800 text-gray-400 p-3 rounded-xl rounded-tl-none border border-gray-700 italic text-xs flex items-center gap-1">
                    typing <span class="animate-bounce">.</span><span class="animate-bounce" style="animation-delay: 0.1s">.</span><span class="animate-bounce" style="animation-delay: 0.2s">.</span>
                </div>
            </div>
        `;
        messagesArea.scrollTop = messagesArea.scrollHeight;

        try {
            // Send message to backend
            const response = await fetch('http://localhost:8000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: message })
            });
            
            const data = await response.json();
            
            // Remove typing indicator
            document.getElementById(typingId).remove();

            if (data.success) {
                appendMessage(data.reply, false);
            } else {
                appendMessage("Sorry, my systems are currently offline. Please email support.", false);
            }
        } catch (error) {
            document.getElementById(typingId).remove();
            appendMessage("Network error. Please try again later.", false);
        }
    }

    // Handle standard typing form submission
    if (chatForm) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            processMessage(chatInput.value.trim());
        });
    }

    // Attach to window so our HTML buttons can trigger this!
    window.sendQuickReply = (text) => {
        processMessage(text);
    };
});