# Mental Health Assessment App

A comprehensive mental health monitoring and assessment application with emotion detection, mood tracking, and interactive questionnaires.

## Features

### 🧠 Mental Health Assessments
- **PHQ-9 Depression Assessment**: 9-question standardized depression screening
- **GAD-7 Anxiety Assessment**: 7-question generalized anxiety disorder screening  
- **PSS-10 Stress Assessment**: 10-question perceived stress scale
- **Interactive Question Flow**: One question at a time with smooth transitions
- **Multiple Choice Options**: 4-point scale (Not at all, Several days, More than half the days, Nearly every day)
- **Detailed Results**: Score interpretation, severity levels, and personalized recommendations

### 😊 Emotion Expression
- **Emoji Selection**: 12 different emotions to express current feelings
- **Written Responses**: Optional text area for detailed emotion descriptions
- **Personalized Assessment**: Emotion data integrated with questionnaire results

### 🎨 Engaging Micro-Interactions
- **Smooth Animations**: Fade-in, bounce, pulse, and float effects
- **Progress Indicators**: Animated progress bars and question counters
- **Hover Effects**: Card lifting, scaling, and glow animations
- **Particle Effects**: Burst animations on button interactions
- **Floating Action Button**: Quick access to main features with particle effects

### 📊 Dashboard & Tracking
- **Mood Tracker**: Daily mood logging with emoji selection and notes
- **Sleep & Lifestyle**: Sleep hours, exercise, and diet quality tracking
- **Stress & Anxiety**: Slider-based stress and anxiety level logging
- **Analytics**: Visual charts and insights based on user data
- **Weekly Overview**: Trend visualization with interactive charts

### 🧘 Coping Tools
- **Breathing Exercises**: Box breathing (4-4-4-4) and 4-7-8 techniques
- **Guided Meditation**: Journaling with breathing exercise integration
- **Visual Breathing Guide**: Animated circle that scales with breathing phases
- **Glitter Overlay**: Calming particle effects during breathing exercises

### 📷 Emotion Detection
- **Real-time Camera**: Live emotion detection from webcam feed
- **Image Upload**: Emotion analysis from uploaded photos
- **Confidence Scores**: Detailed probability breakdown for each emotion
- **Multiple Emotions**: Detects angry, disgust, fear, happy, neutral, sad, surprise

### 🌟 User Experience
- **Dark/Light Mode**: Toggle between themes with system preference detection
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Smooth Transitions**: All interactions include smooth animations
- **Accessibility**: High contrast colors and clear typography
- **Server Status**: Real-time backend connection monitoring

## Technical Stack

### Frontend
- **React**: Modern functional components with hooks
- **React Router**: Client-side routing and navigation
- **Tailwind CSS**: Utility-first styling with custom animations
- **Recharts**: Interactive data visualization
- **Canvas API**: Custom particle effects and animations

### Backend
- **Flask**: Python web framework
- **Keras/TensorFlow**: Deep learning emotion detection model
- **OpenCV**: Computer vision for face detection
- **CORS**: Cross-origin resource sharing for API access

### AI/ML
- **Emotion Detection Model**: Pre-trained CNN for facial emotion recognition
- **Face Detection**: Haar cascade classifier for face localization
- **Real-time Processing**: Live camera feed analysis

## Getting Started

### Prerequisites
- Python 3.7+
- Node.js 14+
- npm or yarn

### Backend Setup
```bash
cd backend
pip install -r requirement.txt
python server.py
```

### Frontend Setup
```bash
cd health
npm install
npm start
```

### Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Assessment Details

### PHQ-9 (Patient Health Questionnaire-9)
- **Purpose**: Depression screening
- **Questions**: 9 items about depression symptoms over the last 2 weeks
- **Scoring**: 0-27 points
- **Severity Levels**: Minimal (0-4), Mild (5-9), Moderate (10-14), Moderately Severe (15-19), Severe (20-27)

### GAD-7 (Generalized Anxiety Disorder-7)
- **Purpose**: Anxiety screening
- **Questions**: 7 items about anxiety symptoms over the last 2 weeks
- **Scoring**: 0-21 points
- **Severity Levels**: Minimal (0-4), Mild (5-9), Moderate (10-14), Severe (15-21)

### PSS-10 (Perceived Stress Scale-10)
- **Purpose**: Stress level assessment
- **Questions**: 10 items about stress perception over the last month
- **Scoring**: 0-40 points
- **Severity Levels**: Low (0-13), Moderate (14-26), High (27-40)

## API Endpoints

### Assessments
- `POST /assessments` - Submit assessment results
- `GET /assessments` - Retrieve assessment history

### Mood Tracking
- `POST /mood` - Log mood entry
- `GET /mood` - Retrieve mood history

### Stress & Anxiety
- `POST /stress` - Log stress/anxiety levels
- `GET /stress` - Retrieve stress history

### Sleep & Lifestyle
- `POST /sleep` - Log sleep and lifestyle data
- `GET /sleep` - Retrieve sleep history

### Emotion Detection
- `POST /predict` - Analyze emotion from image
- `GET /health` - Check server status

## Customization

### Adding New Assessments
1. Add question set to `questionSets` object in `Assessments` component
2. Implement scoring logic in `calculateResults` function
3. Add backend scoring function in `server.py`

### Styling Modifications
- Custom animations in `App.css`
- Color scheme in Tailwind config
- Component-specific styles in JSX

### Micro-Interactions
- Animation classes: `animate-fadeInUp`, `animate-bounce`, `animate-pulse`
- Hover effects: `hover-lift`, `hover-scale`, `card-hover`
- Particle effects: `ParticleBurst`, `GlitterOverlay`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This application is for educational and self-assessment purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of qualified health providers with questions about mental health conditions.
