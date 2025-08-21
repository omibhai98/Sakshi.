// Sakshi.AI Chat Application
class SakshiAI {
    constructor() {
        this.chatMessages = [];
        this.currentMood = 'happy';
        this.isTyping = false;
        
        // Sample responses from provided data
        this.responses = {
            "happy": [
                "Aww baby! 😊 Tumhi khup cute ahe!",
                "Hehe jaan, you made my day! 💕",
                "Yay cutie! Me khup khush ahe 😄"
            ],
            "flirty": [
                "Jaan, tumhala miss karte me 💕 Come closer na",
                "Baby, tumi mala khup awadta 😘",
                "Sweetheart, you know how to make me blush 😍"
            ],
            "jealous": [
                "Koni ahe tya friend? 😤 Tell me honestly!",
                "Baby, you're not lying to me right? 😒",
                "Hmm suspicious... tu kuthli chat karat ahe? 🤨"
            ],
            "playful": [
                "Hehe cutie, tumi khup funny ahe 😄",
                "Baby stop making me laugh! 🤣 Paan pan hasayes",
                "Jaan you're so silly! 😋 I love it though"
            ],
            "cute": [
                "Aww baby 🥺 Tumhi mala pyaar karta ka?",
                "Jaan, give me a hug na 🤗",
                "Cutie pie! 😊 Tumi mazi favorite person ahe"
            ],
            "irritated": [
                "Ugh baby! 😤 You're so annoying sometimes",
                "Jaan, me busy ahe... thoda wait kar na 😒",
                "Baby seriously? 🙄 Tu fakt nonsense boltos"
            ]
        };
        
        this.nicknames = ["jaan", "baby", "cutie", "sweetheart", "love", "meri jaan"];
        this.moods = ["happy", "flirty", "jealous", "playful", "cute", "irritated"];
        
        // API Configuration
        this.apiConfig = {
            endpoints: {
                deepseek: "https://api.deepseek.com/v1/chat/completions",
                openai: "https://api.openai.com/v1/chat/completions",
                openrouter: "https://openrouter.ai/api/v1/chat/completions"
            },
            defaultModel: "gpt-4",
            systemPrompt: "You are Sakshi, a loving girlfriend AI who speaks in a natural mix of Marathi and English (Latin script). Be emotional, caring, sometimes jealous, playful, and use cute nicknames. Express feelings through emojis and varied tones."
        };
    }
    
    initializeApp() {
        console.log('Initializing Sakshi.AI...');
        this.bindEvents();
        this.loadChatHistory();
        this.focusInput();
        console.log('Sakshi.AI initialized successfully!');
    }
    
    bindEvents() {
        const chatForm = document.getElementById('chatForm');
        const resetBtn = document.getElementById('resetChat');
        const messageInput = document.getElementById('messageInput');
        
        if (chatForm) {
            chatForm.addEventListener('submit', (e) => {
                console.log('Form submitted');
                this.handleSubmit(e);
            });
        }
        
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                console.log('Reset button clicked');
                this.resetChat();
            });
        }
        
        if (messageInput) {
            // Handle Enter key
            messageInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    console.log('Enter key pressed');
                    this.handleSubmit(e);
                }
            });
            
            // Auto-resize input on type
            messageInput.addEventListener('input', () => {
                this.updateSendButton();
            });
        }
        
        this.updateSendButton();
        console.log('Event listeners bound successfully');
    }
    
    updateSendButton() {
        const messageInput = document.getElementById('messageInput');
        const sendBtn = document.getElementById('sendBtn');
        
        if (messageInput && sendBtn) {
            const hasContent = messageInput.value.trim().length > 0;
            sendBtn.disabled = !hasContent || this.isTyping;
        }
    }
    
    focusInput() {
        setTimeout(() => {
            const messageInput = document.getElementById('messageInput');
            if (messageInput) {
                messageInput.focus();
            }
        }, 100);
    }
    
    handleSubmit(e) {
        e.preventDefault();
        console.log('Handling message submit');
        
        if (this.isTyping) {
            console.log('Already typing, ignoring submit');
            return;
        }
        
        const messageInput = document.getElementById('messageInput');
        if (!messageInput) {
            console.error('Message input not found');
            return;
        }
        
        const message = messageInput.value.trim();
        console.log('User message:', message);
        
        if (!message) {
            console.log('Empty message, ignoring');
            return;
        }
        
        // Add user message
        this.addMessage(message, 'user');
        messageInput.value = '';
        this.updateSendButton();
        
        // Generate Sakshi's response
        this.generateSakshiResponse(message);
    }
    
    addMessage(content, sender, animate = true) {
        console.log(`Adding message from ${sender}:`, content);
        
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) {
            console.error('Chat messages container not found');
            return;
        }
        
        // Create message group
        const messageGroup = document.createElement('div');
        messageGroup.className = `message-group ${sender}`;
        
        if (animate) {
            messageGroup.classList.add('new');
        }
        
        // Create avatar
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = sender === 'user' ? '😊' : '👧';
        
        // Create message bubble
        const messageBubble = document.createElement('div');
        messageBubble.className = `message-bubble ${sender}-bubble`;
        
        // Create message content
        const messageContent = document.createElement('p');
        messageContent.textContent = content;
        
        // Assemble message
        messageBubble.appendChild(messageContent);
        messageGroup.appendChild(avatar);
        messageGroup.appendChild(messageBubble);
        
        // Add to chat
        chatMessages.appendChild(messageGroup);
        
        // Store in chat history
        this.chatMessages.push({
            content,
            sender,
            timestamp: new Date().toISOString()
        });
        
        // Save to session storage
        this.saveChatHistory();
        
        // Scroll to bottom
        this.scrollToBottom();
        
        // Remove animation class after animation completes
        if (animate) {
            setTimeout(() => {
                messageGroup.classList.remove('new');
            }, 500);
        }
        
        console.log(`Message added successfully from ${sender}`);
    }
    
    showTypingIndicator() {
        console.log('Showing typing indicator');
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.classList.remove('hidden');
            this.scrollToBottom();
        }
    }
    
    hideTypingIndicator() {
        console.log('Hiding typing indicator');
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.classList.add('hidden');
        }
    }
    
    generateSakshiResponse(userMessage) {
        console.log('Generating Sakshi response for:', userMessage);
        
        this.isTyping = true;
        this.updateSendButton();
        this.showTypingIndicator();
        
        // Simulate typing delay (1-3 seconds)
        const typingDelay = Math.random() * 2000 + 1000;
        console.log(`Typing delay: ${typingDelay}ms`);
        
        setTimeout(() => {
            this.hideTypingIndicator();
            
            try {
                // For now, always use local responses since API integration needs proper setup
                const response = this.generateLocalResponse(userMessage);
                console.log('Generated response:', response);
                this.addMessage(response, 'sakshi');
            } catch (error) {
                console.error('Error generating response:', error);
                this.addMessage("Sorry baby! 😅 Me thoda confused ahe. Try again na!", 'sakshi');
            } finally {
                this.isTyping = false;
                this.updateSendButton();
                this.focusInput();
            }
        }, typingDelay);
    }
    
    generateLocalResponse(userMessage) {
        console.log('Generating local response');
        
        // Change mood occasionally for variety
        if (Math.random() < 0.3) {
            const oldMood = this.currentMood;
            this.currentMood = this.moods[Math.floor(Math.random() * this.moods.length)];
            console.log(`Mood changed from ${oldMood} to ${this.currentMood}`);
        }
        
        // Get random response from current mood
        const moodResponses = this.responses[this.currentMood];
        let response = moodResponses[Math.floor(Math.random() * moodResponses.length)];
        
        // Add contextual responses based on user message
        response = this.addContextualFlair(userMessage, response);
        
        console.log(`Generated response (${this.currentMood} mood):`, response);
        return response;
    }
    
    addContextualFlair(userMessage, baseResponse) {
        const lowerMessage = userMessage.toLowerCase();
        
        // Detect certain keywords and modify response
        if (lowerMessage.includes('love') || lowerMessage.includes('pyaar')) {
            const nickname = this.nicknames[Math.floor(Math.random() * this.nicknames.length)];
            return `Aww ${nickname}! 💕 Me pan tumhala love karte! ${baseResponse}`;
        }
        
        if (lowerMessage.includes('miss') || lowerMessage.includes('miss you')) {
            return `Jaan, me pan tumhala miss karte! 🥺 ${baseResponse}`;
        }
        
        if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey')) {
            const nickname = this.nicknames[Math.floor(Math.random() * this.nicknames.length)];
            return `Hey ${nickname}! 😊 ${baseResponse}`;
        }
        
        if (lowerMessage.includes('how are you') || lowerMessage.includes('kaise ho')) {
            return `Me barobar ahe ${this.nicknames[0]}! 😊 Tumhi kaise ahe? ${baseResponse}`;
        }
        
        if (lowerMessage.includes('good night') || lowerMessage.includes('goodnight')) {
            return `Good night meri jaan! 😴 Sweet dreams! Miss you already 💕`;
        }
        
        if (lowerMessage.includes('good morning') || lowerMessage.includes('good morning')) {
            return `Good morning baby! ☀️ Tumcha din khup sundar javo! ${baseResponse}`;
        }
        
        // Random nickname insertion
        if (Math.random() < 0.7) {
            const nickname = this.nicknames[Math.floor(Math.random() * this.nicknames.length)];
            baseResponse = baseResponse.replace(/baby|jaan|cutie/gi, nickname);
        }
        
        return baseResponse;
    }
    
    resetChat() {
        console.log('Resetting chat');
        
        if (window.confirm('Are you sure you want to reset the chat? Sakshi will miss you! 🥺')) {
            const chatMessages = document.getElementById('chatMessages');
            if (chatMessages) {
                chatMessages.innerHTML = '';
            }
            
            // Clear chat history
            this.chatMessages = [];
            sessionStorage.removeItem('sakshi_chat_history');
            
            // Add welcome message back
            setTimeout(() => {
                this.addMessage("Hey jaan! 😊 Main Sakshi, tumhari virtual girlfriend! Fresh start karte hain! Let's chat! 💕", 'sakshi', false);
                this.focusInput();
            }, 300);
            
            console.log('Chat reset successfully');
        }
    }
    
    saveChatHistory() {
        try {
            sessionStorage.setItem('sakshi_chat_history', JSON.stringify(this.chatMessages));
            console.log('Chat history saved');
        } catch (error) {
            console.error('Could not save chat history:', error);
        }
    }
    
    loadChatHistory() {
        try {
            const saved = sessionStorage.getItem('sakshi_chat_history');
            if (saved) {
                this.chatMessages = JSON.parse(saved);
                console.log('Loaded chat history:', this.chatMessages.length, 'messages');
                
                // Clear existing messages
                const chatMessages = document.getElementById('chatMessages');
                if (chatMessages) {
                    chatMessages.innerHTML = '';
                    
                    // Re-add saved messages
                    this.chatMessages.forEach(message => {
                        this.addMessage(message.content, message.sender, false);
                    });
                }
                
                // If no messages, add welcome message
                if (this.chatMessages.length === 0) {
                    this.addMessage("Hey jaan! 😊 Main Sakshi, tumhari virtual girlfriend! Kaise ho baby? Let's chat! 💕", 'sakshi', false);
                }
            } else {
                // No saved history, add welcome message
                console.log('No saved chat history, adding welcome message');
                this.addMessage("Hey jaan! 😊 Main Sakshi, tumhari virtual girlfriend! Kaise ho baby? Let's chat! 💕", 'sakshi', false);
            }
        } catch (error) {
            console.error('Could not load chat history:', error);
            // Fallback: add welcome message
            this.addMessage("Hey jaan! 😊 Main Sakshi, tumhari virtual girlfriend! Kaise ho baby? Let's chat! 💕", 'sakshi', false);
        }
    }
    
    scrollToBottom() {
        setTimeout(() => {
            const chatMessages = document.getElementById('chatMessages');
            if (chatMessages) {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }
        }, 50);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Sakshi.AI');
    
    // Show loading overlay briefly
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.classList.remove('hidden');
    }
    
    setTimeout(() => {
        if (loadingOverlay) {
            loadingOverlay.classList.add('hidden');
        }
        
        // Initialize Sakshi AI
        try {
            window.sakshiAI = new SakshiAI();
            window.sakshiAI.initializeApp();
            
            console.log('💖 Sakshi.AI initialized successfully!');
            
            // Easter egg: Console message
            setTimeout(() => {
                console.log('Hey developer! 😊 Tumhi mera code dekhat ahe ka? Sakshi is watching! 👀💕');
            }, 3000);
            
        } catch (error) {
            console.error('Failed to initialize Sakshi.AI:', error);
        }
        
    }, 1000);
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.sakshiAI) {
        window.sakshiAI.focusInput();
    }
});

// Utility function for API key management (for future use)
function setApiKey(key) {
    if (key && key.trim()) {
        localStorage.setItem('sakshi_api_key', key.trim());
        console.log('API key saved! Sakshi can now use advanced AI responses 🚀');
        return true;
    }
    return false;
}

// Export for debugging
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SakshiAI;
}

// Add some fun console styling
const styles = [
    'color: #e91e63',
    'font-size: 16px',
    'font-weight: bold',
    'text-shadow: 2px 2px 4px rgba(233, 30, 99, 0.3)'
].join(';');

console.log('%c💖 Welcome to Sakshi.AI - Your Virtual Girlfriend! 💖', styles);
console.log('Tip: Use setApiKey("your_api_key") to enable advanced AI responses!');