# Analytics & Goals Feature - Implementation Guide

## 🎯 Overview

This document describes the newly implemented **Analytics** and **Goals** features for the MindCare mental health wellness application.

## ✨ New Features

### 1. Analytics Dashboard (`/analytics`)
A comprehensive analytics page that provides detailed insights into mental wellness data with beautiful visualizations.

#### Features:
- **📊 Interactive Charts:**
  - Mood Trend (30-day area chart)
  - Mood Distribution (pie chart)
  - Sleep vs Mood Correlation (dual-axis line chart)
  - Wellness Overview (radar chart)
  - Assessment Trends (bar chart)

- **📈 Key Metrics Cards:**
  - Average Mood Score (last 7 days)
  - Average Sleep Hours (last 7 days)
  - Average Exercise Minutes (last 7 days)
  - Total Entries Count

- **💡 AI Insights:**
  - Automated insights based on sleep patterns
  - Mood stability analysis
  - Activity level recommendations

- **🎨 Modern UI:**
  - Dark gradient background with animated orbs
  - Glass morphism effects
  - Smooth animations and transitions
  - Responsive design

#### Tech Stack:
- React with Recharts for data visualization
- Tailwind CSS for styling
- RESTful API integration

### 2. Goals Tracking System (`/goals`)
A comprehensive wellness goal tracking system to help users set, monitor, and achieve their mental health objectives.

#### Features:
- **🎯 Goal Management:**
  - Create custom wellness goals
  - 8 categories: Wellness, Sleep, Exercise, Mood, Mindfulness, Social, Nutrition, Learning
  - Set target values and track progress
  - Daily/Weekly/Monthly frequency options

- **📊 Progress Tracking:**
  - Visual progress bars
  - Real-time progress updates
  - Current vs. Target value display
  - Percentage completion

- **✅ Goal Completion:**
  - Mark goals as complete
  - Celebration of achievements
  - Completed goals archive
  - Completion timestamps

- **📈 Stats Overview:**
  - Active Goals count
  - Completed Goals count
  - Average Progress percentage
  - On Track goals (>50% progress)

- **🎨 Beautiful UI:**
  - Color-coded categories
  - Gradient backgrounds
  - Smooth animations
  - Motivational quotes

#### Tech Stack:
- React with hooks (useState, useEffect)
- Local Storage fallback
- Backend API integration
- Tailwind CSS

## 🚀 Getting Started

### Prerequisites
```bash
# Make sure you have Node.js and Python installed
node --version
python --version
```

### Installation

1. **Frontend Setup:**
```bash
cd health
npm install
npm start
```

2. **Backend Setup:**
```bash
cd backend
pip install -r requirements.txt
python server.py
```

### Running the Application

1. Start the backend server:
```bash
cd backend
python server.py
```
The server will run on `http://localhost:5000`

2. Start the frontend:
```bash
cd health
npm start
```
The app will open at `http://localhost:3000`

## 📡 API Endpoints

### Goals API

#### GET /goals
Get all wellness goals
```json
Response: [
  {
    "id": 1,
    "title": "Sleep 8 hours daily",
    "description": "Improve sleep quality",
    "category": "sleep",
    "targetValue": 30,
    "currentValue": 15,
    "progress": 50,
    "frequency": "daily",
    "completed": false,
    "createdAt": "2025-01-01T00:00:00",
    "timestamp": "2025-01-01T00:00:00"
  }
]
```

#### POST /goals
Create a new goal
```json
Request: {
  "title": "Sleep 8 hours daily",
  "description": "Improve sleep quality",
  "category": "sleep",
  "targetValue": 30,
  "currentValue": 0,
  "frequency": "daily"
}

Response: {
  "id": 1,
  "title": "Sleep 8 hours daily",
  ...
}
```

#### PUT /goals/:id
Update a goal
```json
Request: {
  "currentValue": 20,
  "progress": 66.67
}

Response: {
  "id": 1,
  "currentValue": 20,
  "progress": 66.67,
  ...
}
```

#### DELETE /goals/:id
Delete a goal
```json
Response: {
  "success": true
}
```

### Analytics API

#### GET /assessments
Get all assessment data for analytics

#### GET /mood
Get mood logs for trend analysis

#### GET /sleep
Get sleep logs for correlation analysis

## 🎨 UI Components

### Analytics Page Components
1. **Key Metrics Cards** - Display summary statistics
2. **Mood Trend Chart** - 30-day area chart
3. **Mood Distribution** - Pie chart breakdown
4. **Sleep vs Mood** - Correlation line chart
5. **Wellness Radar** - Multi-dimensional overview
6. **Assessment Trends** - Bar chart for PHQ-9, GAD-7, PSS-10
7. **AI Insights** - Automated recommendations

### Goals Page Components
1. **Stats Overview Cards** - Active, Completed, Progress, On Track
2. **Create Goal Form** - Category, Title, Description, Target, Frequency
3. **Active Goals Grid** - Progress tracking cards
4. **Completed Goals** - Achievement showcase
5. **Motivational Section** - Quotes and tips

## 🔄 Navigation

### Access Points

1. **From Homepage:**
   - Click on "Smart Analytics" card (📊)
   - Click on "Wellness Goals" card (🎯)

2. **From Dashboard:**
   - Click on "Analytics" card
   - Click on "Goals" card

3. **Direct URLs:**
   - `/analytics` - Analytics Dashboard
   - `/goals` - Goals Tracking

## 💾 Data Storage

### Frontend (Fallback)
- Goals are stored in `localStorage` if backend is unavailable
- Key: `wellness_goals`
- Auto-syncs when backend becomes available

### Backend (Primary)
- In-memory storage (session-based)
- Persistent storage can be added via database integration

## 🎯 Features Roadmap

### Phase 1 (✅ Completed)
- [x] Analytics dashboard with charts
- [x] Goals tracking system
- [x] Backend API endpoints
- [x] UI/UX implementation
- [x] Navigation integration

### Phase 2 (🔄 Planned)
- [ ] Database persistence (SQLite/PostgreSQL)
- [ ] Goal reminders and notifications
- [ ] Export analytics as PDF/CSV
- [ ] Advanced filtering and date ranges
- [ ] Goal templates library
- [ ] Achievement badges and gamification

### Phase 3 (📋 Future)
- [ ] Social sharing of achievements
- [ ] Goal collaboration with friends
- [ ] AI-powered goal recommendations
- [ ] Predictive analytics
- [ ] Mobile app integration

## 🐛 Troubleshooting

### Analytics Not Loading
1. Check if backend is running: `http://localhost:5000/health`
2. Verify data exists: Log mood, sleep, or take assessments
3. Check browser console for errors

### Goals Not Saving
1. Verify backend connection
2. Check localStorage fallback in DevTools
3. Ensure unique goal IDs

### Charts Not Rendering
1. Clear browser cache
2. Check Recharts installation: `npm list recharts`
3. Verify data format in console

## 📱 Responsive Design

Both Analytics and Goals pages are fully responsive:
- **Desktop:** Full grid layout with all features
- **Tablet:** Adjusted grid (2 columns)
- **Mobile:** Single column, stacked layout

## 🎨 Design System

### Color Palette
- **Primary:** Blue (#3B82F6) to Purple (#8B5CF6)
- **Success:** Green (#10B981)
- **Warning:** Orange (#F59E0B)
- **Error:** Red (#EF4444)

### Category Colors (Goals)
- Wellness: Green
- Sleep: Indigo/Purple
- Exercise: Orange/Red
- Mood: Yellow/Amber
- Mindfulness: Blue/Cyan
- Social: Pink/Rose
- Nutrition: Lime/Green
- Learning: Violet/Fuchsia

## 🔐 Security Considerations

1. All API endpoints use CORS protection
2. Input validation on both frontend and backend
3. XSS protection via React's built-in escaping
4. Future: Add authentication and authorization

## 📊 Analytics Metrics

### Tracked Metrics
1. **Mood Score:** 1-5 scale from mood emojis
2. **Sleep Hours:** Decimal hours (e.g., 7.5)
3. **Exercise Minutes:** Integer minutes
4. **Assessment Scores:** PHQ-9, GAD-7, PSS-10

### Calculations
- **Average Mood:** Sum of scores / Count
- **Mood Trend:** 30-day moving average
- **Correlation:** Sleep hours vs Mood score
- **Progress:** (Current / Target) × 100

## 🤝 Contributing

To add new features:
1. Create feature branch
2. Implement frontend component
3. Add backend endpoint (if needed)
4. Update this documentation
5. Test thoroughly
6. Submit pull request

## 📝 License

This project is part of the MindCare Mental Health Platform.

## 👥 Support

For issues or questions:
1. Check this documentation
2. Review browser console logs
3. Verify backend logs
4. Create an issue on GitHub

---

**Happy Tracking! 🎯📊💪**

