/**
 * AI Health Assistant Chatbot
 * Integrates with backend API, handles weather data, yes/no questions, voice input/output, and displays disclaimers
 */

class AssistantManager {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendButton = document.querySelector('.send-button');
        this.voiceButton = document.getElementById('voiceButton');
        this.isTyping = false;
        this.conversationHistory = [];
        this.isListening = false;
        this.speechRecognition = null;
        this.speechSynthesis = window.speechSynthesis;

        this.init();
    }

    /**
     * Get translated text based on current language
     */
    translate(key) {
        if (!languageManager) return key;
        return languageManager.getTranslation(key);
    }

    init() {
        this.bindEvents();
        this.initSpeechRecognition();

        // Check if there's a pending query from diseases page
        const pendingQuery = sessionStorage.getItem('assistantQuery');
        const sourcePage = sessionStorage.getItem('sourcePage');

        if (pendingQuery && sourcePage === 'diseases') {
            // Clear the stored query
            sessionStorage.removeItem('assistantQuery');
            sessionStorage.removeItem('sourcePage');

            // Auto-send the query
            setTimeout(() => {
                this.chatInput.value = pendingQuery;
                this.sendMessage();
            }, 500);
        } else if (!this.chatMessages.querySelector('.message.bot')) {
            this.addMessage(this.translate('assistant.prompts.greeting'), 'bot');
        }
    }

    bindEvents() {
        // Send message on button click
        if (this.sendButton) {
            this.sendButton.addEventListener('click', () => this.sendMessage());
        }

        // Voice button event
        if (this.voiceButton) {
            this.voiceButton.addEventListener('click', () => this.toggleVoiceInput());
        }

        // Send message on Enter key
        if (this.chatInput) {
            this.chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });

            // Handle input changes to show/hide send button
            this.chatInput.addEventListener('input', () => {
                this.updateSendButtonState();
            });
        }
    }

    updateSendButtonState() {
        if (this.sendButton) {
            const hasText = this.chatInput.value.trim().length > 0;
            this.sendButton.disabled = this.isTyping || !hasText;
            this.sendButton.style.opacity = (this.isTyping || !hasText) ? '0.5' : '1';
        }
    }

    initSpeechRecognition() {
        // Check for browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.warn('Speech recognition not supported in this browser');
            if (this.voiceButton) {
                this.voiceButton.style.display = 'none';
            }
            return;
        }

        this.speechRecognition = new SpeechRecognition();
        this.speechRecognition.continuous = false;
        this.speechRecognition.interimResults = false;
        this.speechRecognition.lang = 'en-US'; // Default to English

        // Update language based on current selection
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            this.updateSpeechLanguage(languageSelect.value);
            languageSelect.addEventListener('change', (e) => {
                this.updateSpeechLanguage(e.target.value);
            });
        }

        this.speechRecognition.onstart = () => {
            this.isListening = true;
            this.voiceButton.classList.add('listening');
            console.log('Voice recognition started');
        };

        this.speechRecognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            this.chatInput.value = transcript;
            this.updateSendButtonState();
            // Auto-send the message
            setTimeout(() => {
                this.sendMessage();
            }, 500);
        };

        this.speechRecognition.onend = () => {
            this.isListening = false;
            this.voiceButton.classList.remove('listening');
            console.log('Voice recognition ended');
        };

        this.speechRecognition.onerror = (event) => {
            this.isListening = false;
            this.voiceButton.classList.remove('listening');
            console.error('Speech recognition error:', event.error);
            this.addMessage('Sorry, I couldn\'t hear you clearly. Please try again or type your message.', 'bot');
        };
    }

    updateSpeechLanguage(lang) {
        if (this.speechRecognition) {
            // Map language codes to speech recognition languages
            const langMap = {
                'en': 'en-US',
                'te': 'te-IN'
            };
            this.speechRecognition.lang = langMap[lang] || 'en-US';
        }
    }

    toggleVoiceInput() {
        if (!this.speechRecognition) {
            alert('Voice input is not supported in your browser.');
            return;
        }

        if (this.isListening) {
            this.speechRecognition.stop();
        } else {
            try {
                this.speechRecognition.start();
            } catch (error) {
                console.error('Error starting speech recognition:', error);
                alert('Unable to start voice recognition. Please try again.');
            }
        }
    }

    speakText(text) {
        if (!this.speechSynthesis) {
            console.warn('Speech synthesis not supported');
            return;
        }

        // Cancel any ongoing speech
        this.speechSynthesis.cancel();

        // Clean text for speech (remove markdown, emojis, etc.)
        const cleanText = text
            .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
            .replace(/⚠️/g, 'Warning:') // Replace warning emoji
            .replace(/🏥/g, '') // Remove hospital emoji
            .replace(/💚/g, '') // Remove heart emoji
            .replace(/\n/g, ' ') // Replace newlines with spaces
            .trim();

        const utterance = new SpeechSynthesisUtterance(cleanText);

        // Get current language for speech
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            const lang = languageSelect.value;
            utterance.lang = lang === 'te' ? 'te-IN' : 'en-US';
        } else {
            utterance.lang = 'en-US';
        }

        // Set speech properties
        utterance.rate = 0.9; // Slightly slower for clarity
        utterance.pitch = 1;
        utterance.volume = 0.8;

        // Add visual feedback for speech
        utterance.onstart = () => {
            console.log('Speaking response');
        };

        utterance.onend = () => {
            console.log('Finished speaking');
        };

        utterance.onerror = (error) => {
            console.error('Speech synthesis error:', error);
        };

        this.speechSynthesis.speak(utterance);
    }

    async sendMessage() {
        if (this.isTyping) return;

        const message = this.chatInput.value.trim();
        if (!message) return;

        // Add user message to chat
        this.addMessage(message, 'user');
        this.chatInput.value = '';
        this.updateSendButtonState();

        // Show typing indicator
        this.showTypingIndicator();

        try {
            // Get current weather and location data
            const weatherData = weatherManager.getWeatherData();
            const locationData = weatherManager.getCurrentLocation();

            // Send to backend API with enhanced context
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    weatherData: weatherData,
                    location: locationData
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            // Hide typing indicator
            this.hideTypingIndicator();

            // Add bot response
            if (data.response) {
                this.addMessage(data.response, 'bot');
                // Speak the response after a short delay
                setTimeout(() => {
                    this.speakText(data.response);
                }, 1000);
            } else if (data.error) {
                this.addMessage(`Error: ${data.error}`, 'bot');
            } else {
                this.addMessage('Sorry, I couldn\'t process your request. Please try again.', 'bot');
            }

        } catch (error) {
            console.error('Chat error:', error);
            this.hideTypingIndicator();
            this.addMessage('Sorry, I\'m experiencing technical difficulties. Please try again later.', 'bot');
        }
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        // Format the message content
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        // Handle markdown-like formatting for bold text
        let formattedText = text;
        formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formattedText = formattedText.replace(/^⚠️ /gm, '<i class="fas fa-exclamation-triangle"></i> ');

        // Convert newlines to <br>
        formattedText = formattedText.replace(/\n/g, '<br>');

        contentDiv.innerHTML = `<p>${formattedText}</p>`;
        messageDiv.appendChild(contentDiv);

        // Add event listeners to disable highlight effects on interaction
        const disableHighlight = () => {
            contentDiv.style.transform = 'none';
            contentDiv.style.background = sender === 'bot' ? '#4CAF50' : '#E8F5E8';
            contentDiv.style.boxShadow = '0 1px 5px rgba(0,0,0,0.1)';
        };

        contentDiv.addEventListener('mouseenter', disableHighlight);
        contentDiv.addEventListener('mouseleave', () => {
            // Reset to default state
            contentDiv.style.transform = '';
            contentDiv.style.background = '';
            contentDiv.style.boxShadow = '';
        });

        contentDiv.addEventListener('click', disableHighlight);
        contentDiv.addEventListener('touchstart', disableHighlight);

        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;

        // Store in conversation history for context
        this.conversationHistory.push({
            text: text,
            sender: sender,
            timestamp: new Date()
        });

        // Limit history to last 50 messages
        if (this.conversationHistory.length > 50) {
            this.conversationHistory.shift();
        }
    }

    showTypingIndicator() {
        this.isTyping = true;
        this.updateSendButtonState();

        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;

        this.chatMessages.appendChild(typingDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        this.isTyping = false;
        this.updateSendButtonState();

        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    // Handle yes/no questions specifically
    isYesNoQuestion(message) {
        const lowerMessage = message.toLowerCase();
        return lowerMessage.includes('yes or no') ||
               lowerMessage.includes('do you') ||
               lowerMessage.includes('are you') ||
               lowerMessage.includes('can you') ||
               lowerMessage.includes('should i') ||
               lowerMessage.includes('is it') ||
               lowerMessage.includes('does it') ||
               lowerMessage.includes('will i') ||
               lowerMessage.includes('can i') ||
               lowerMessage.match(/\b(yes|no|maybe|perhaps)\b.*\?/);
    }

    // Get conversation context for better responses
    getConversationContext() {
        return this.conversationHistory.slice(-6); // Last 6 messages for context
    }

    // Clear chat history
    clearHistory() {
        this.conversationHistory = [];
        this.chatMessages.innerHTML = '';
        this.addMessage(this.translate('assistant.prompts.greeting'), 'bot');
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for other scripts to load
    setTimeout(() => {
        if (typeof languageManager !== 'undefined' && typeof weatherManager !== 'undefined') {
            window.assistantManager = new AssistantManager();
        } else {
            console.warn('Required dependencies not loaded. Retrying...');
            // Retry after a short delay
            setTimeout(() => {
                window.assistantManager = new AssistantManager();
            }, 1000);
        }
    }, 100);
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AssistantManager;
}