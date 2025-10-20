/**
 * Language module for handling bilingual switching between English and Telugu
 * Handles loading translations, setting language preferences, and updating UI elements
 */

class LanguageManager {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = {};
        this.init();
    }

    /**
     * Initialize the language manager
     */
    async init() {
        // Load saved language preference
        const savedLanguage = localStorage.getItem('language') || 'en';
        await this.setLanguage(savedLanguage);

        // Set up language selector event listener
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = this.currentLanguage;
            languageSelect.addEventListener('change', (e) => {
                this.setLanguage(e.target.value);
            });
        }
    }

    /**
     * Load translation files for a specific language
     * @param {string} language - Language code ('en' or 'te')
     */
    async loadTranslations(language) {
        try {
            const response = await fetch(`../translations/${language}.json`);
            if (!response.ok) {
                throw new Error(`Failed to load translations for ${language}`);
            }
            this.translations[language] = await response.json();
        } catch (error) {
            console.error('Error loading translations:', error);
            // Fallback to English if Telugu fails to load
            if (language === 'te' && !this.translations['en']) {
                await this.loadTranslations('en');
            }
        }
    }

    /**
     * Set the current language and update the UI
     * @param {string} language - Language code ('en' or 'te')
     */
    async setLanguage(language) {
        if (this.currentLanguage === language && this.translations[language]) {
            this.updateUI();
            return;
        }

        // Load translations if not already loaded
        if (!this.translations[language]) {
            await this.loadTranslations(language);
        }

        this.currentLanguage = language;

        // Save language preference
        localStorage.setItem('language', language);

        // Update document language attribute
        document.documentElement.lang = language;

        this.updateUI();
    }

    /**
     * Update all UI elements with translation keys
     */
    updateUI() {
        const currentTranslations = this.translations[this.currentLanguage];
        if (!currentTranslations) return;

        // Find all elements with data-i18n attribute
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.getTranslation(key);

            if (translation) {
                // Handle different element types
                if (element.tagName === 'INPUT' && element.type === 'placeholder') {
                    element.placeholder = translation;
                } else if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    // For input elements, only update if they haven't been modified by user
                    if (!element.dataset.userModified) {
                        element.placeholder = translation;
                    }
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Update language selector label
        const languageLabel = document.querySelector('.language-selector label');
        if (languageLabel) {
            languageLabel.textContent = this.getTranslation('ui.greetings.welcome');
        }
    }

    /**
     * Get nested translation value by key
     * @param {string} key - Dot-separated key path (e.g., 'ui.menu.home')
     * @returns {string} - Translated text or key if not found
     */
    getTranslation(key) {
        const keys = key.split('.');
        let value = this.translations[this.currentLanguage];

        for (const k of keys) {
            if (value && typeof value === 'object') {
                value = value[k];
            } else {
                return key; // Return key if translation not found
            }
        }

        return typeof value === 'string' ? value : key;
    }

    /**
     * Get the current language code
     * @returns {string} - Current language code
     */
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    /**
     * Check if translations are loaded for a language
     * @param {string} language - Language code
     * @returns {boolean} - True if translations are loaded
     */
    isLoaded(language) {
        return !!this.translations[language];
    }
}

// Create global instance
const languageManager = new LanguageManager();

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LanguageManager;
}