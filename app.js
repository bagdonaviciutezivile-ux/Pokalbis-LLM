const input = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const messagesContainer = document.getElementById('chat-messages');
const typingUI = document.getElementById('typing-ui');

let conversationHistory = [];

// Nustatyti laiką pirmajai žinutei
function setWelcomeTime() {
    const welcomeTime = document.getElementById('welcome-time');
    if (welcomeTime) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('lt-LT', { hour: '2-digit', minute: '2-digit' });
        welcomeTime.textContent = timeString;
    }
}

// Gauti dabartinį laiką
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('lt-LT', { hour: '2-digit', minute: '2-digit' });
}

// Funkcija pridėti žinutę į chatą
function addMessage(text, isUser = true) {
    const time = getCurrentTime();
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    messageDiv.innerHTML = `
        <div class="bubble ${isUser ? 'user-bubble' : 'bot-bubble'}">
            ${text}
        </div>
        <span class="text-[10px] text-gray-400 mt-1 ${isUser ? 'text-right block mr-1' : 'ml-1'}">${time}</span>
    `;

    // Insert before typing indicator
    messagesContainer.insertBefore(messageDiv, typingUI);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Funkcija rodyti typing indikatorių
function showTypingIndicator() {
    typingUI.classList.remove('hidden');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Funkcija pašalinti typing indikatorių
function removeTypingIndicator() {
    typingUI.classList.add('hidden');
}

// Funkcija siųsti žinutę
async function sendMessage() {
    const message = input.value.trim();
    
    if (!message) {
        return;
    }
    
    // Pridėti vartotojo žinutę
    addMessage(message, true);
    input.value = '';
    
    // Disable mygtuką ir input
    sendBtn.disabled = true;
    input.disabled = true;
    
    // Rodyti typing indikatorių
    showTypingIndicator();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                history: conversationHistory
            }),
        });
        
        const data = await response.json();
        
        removeTypingIndicator();
        
        if (!response.ok) {
            throw new Error(data.error || 'Klaida gavus atsakymą');
        }
        
        // Pridėti bot atsakymą
        addMessage(data.response, false);
        
        // Atnaujinti istoriją
        conversationHistory.push(
            { role: 'user', content: message },
            { role: 'assistant', content: data.response }
        );
        
    } catch (error) {
        removeTypingIndicator();
        console.error('Klaida:', error);
        addMessage('Atsiprašau, įvyko klaida. Bandykite dar kartą.', false);
    } finally {
        // Enable mygtuką ir input
        sendBtn.disabled = false;
        input.disabled = false;
        input.focus();
    }
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);

input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !sendBtn.disabled) {
        sendMessage();
    }
});

// Nustatyti laiką kai puslapis užsikrauna
setWelcomeTime();

// Focus input kai puslapis užsikrauna
input.focus();
