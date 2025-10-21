# Seasons of Health

A comprehensive web application that provides seasonal health information, AI-powered health assistant, and community health resources. The app specializes in seasonal diseases like Dengue, Malaria, Flu, Cold, Typhoid, and Heat Stroke, offering evidence-based advice tailored to weather conditions.

## Features

### 🏠 Home Page
- Welcome dashboard with overview of seasonal health information
- Weather integration for location-based health recommendations
- Multilingual support (English and Telugu)

### 🤖 AI Health Assistant
- Interactive chatbot powered by OpenRouter API
- Specialized in seasonal diseases and health prevention
- Voice input and output capabilities using Web Speech API
- Real-time weather data integration for personalized advice
- Medical disclaimers and evidence-based responses

### 📊 Disease Information
- Detailed information about seasonal diseases
- Prevention tips and symptoms
- Weather-correlated health advice

### 💚 Self-Care Tips
- Seasonal wellness recommendations
- Preventive healthcare measures
- Lifestyle tips based on weather conditions

### 🏥 Health Centers
- Directory of nearby healthcare facilities
- Emergency contact information
- Location-based health resource locator

### 📞 Contact Us
- User feedback collection system
- JSON-based storage for form submissions
- Support and improvement suggestions

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **RESTful APIs** for chat functionality and data handling
- **File-based JSON storage** for user feedback
- **Environment variables** for API key management

### Frontend
- **HTML5**, **CSS3**, and **Vanilla JavaScript**
- **Responsive design** with mobile-first approach
- **Web Speech API** for voice recognition and text-to-speech
- **Async/await** for API communications

### External APIs
- **OpenRouter API** for AI-powered health responses
- **OpenWeatherMap API** for weather data integration

## Installation

### Prerequisites
- Node.js (version 14 or higher)
- npm (Node Package Manager)
- Git

### Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd seasons-of-health
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the root directory with the following variables:
   ```env
   PORT=3000
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   MODEL_NAME=your_preferred_model_name
   OPENWEATHER_API_KEY=your_openweather_api_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000`

## Project Structure

```
seasons-of-health/
├── server.js                 # Main Express server
├── package.json             # Dependencies and scripts
├── .env                     # Environment variables
├── README.md                # Project documentation
├── public/                  # Static web files
│   ├── index.html           # Home page
│   ├── assistant.html       # AI Assistant page
│   ├── diseases.html        # Disease information
│   ├── selfcare.html        # Self-care tips
│   ├── healthcenters.html   # Health centers
│   ├── contact.html         # Contact form
│   ├── css/
│   │   └── style.css        # Main stylesheet
│   └── js/
│       ├── ui.js            # UI interactions
│       ├── language.js      # Multilingual support
│       ├── weather.js       # Weather API integration
│       └── assistant.js     # Chatbot functionality
├── translations/            # Language files
│   ├── en.json              # English translations
│   └── te.json              # Telugu translations
└── data/                    # JSON storage directory
    └── feedback.json        # User feedback submissions
```

## API Endpoints

### Health Check
- `GET /api/health` - Server status check

### Chat API
- `POST /api/chat` - Send message to AI assistant
  ```json
  {
    "message": "User's health question",
    "weatherData": {
      "temperature": 25,
      "humidity": 65,
      "location": "City Name"
    }
  }
  ```

### Weather API (Placeholder)
- `GET /api/weather` - Weather data endpoint (implementation pending)

## Usage Guide

### For Users
1. **Navigate the Website:** Use the navigation menu to explore different sections
2. **AI Assistant:** Click on "AI Assistant" to interact with the health chatbot
3. **Voice Features:** Use microphone icons to speak to the assistant
4. **Language Selection:** Choose between English and Telugu using the language selector
5. **Contact Form:** Submit feedback or questions through the contact page

### For Developers
1. **Local Development:** Run `npm run dev` for hot reloading
2. **Testing:** Open browser console for debugging API calls
3. **Customization:** Modify translations in `/translations/` folder
4. **API Integration:** Update API keys in `.env` file

## Features Overview

### Voice Capabilities
- **Speech Recognition:** Click microphone to speak queries
- **Text-to-Speech:** Listen to assistant responses
- **Multi-language Support:** Voice input supports selected language

### Data Storage
- **Local JSON Storage:** Contact form submissions saved to `data/feedback.json`
- **Timestamp Tracking:** Each submission includes date/time
- **Data Privacy:** No personal data transmitted externally

### Responsive Design
- **Mobile-First:** Optimized for smartphones and tablets
- **Cross-Browser:** Compatible with modern web browsers
- **Accessibility:** Screen reader friendly and keyboard navigation

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit changes (`git commit -am 'Add new feature'`)
4. Push to branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## License

This project is licensed under the ISC License - see the package.json file for details.

## Medical Disclaimer

**This application provides general health information for educational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals for personal health concerns. The AI assistant's responses are generated based on general knowledge and should not be used as medical advice.**

## Support

For technical support or questions:
- Email: support@seasonsofhealth.com
- GitHub Issues: Report bugs and request features

## Future Enhancements

- [ ] Offline functionality with PWA support
- [ ] Advanced AI model integration
- [ ] Real-time health alerts based on location
- [ ] Integration with local health department APIs
- [ ] User accounts and health history tracking
- [ ] Mobile application development# Seasons-diseases
