# 📷 Camera Mood Tracker Feature

## Overview
The Camera Mood Tracker is an AI-powered feature that uses your device's camera to automatically detect and track your mood based on facial expressions.

## Features

### 🎯 **Real-time Emotion Detection**
- **Live Camera Feed**: Access your device's camera for real-time mood analysis
- **AI Analysis**: Uses machine learning to detect 7 different emotions:
  - 😃 Happy
  - 😢 Sad
  - 😠 Angry
  - 😰 Fear
  - 😲 Surprise
  - 😐 Neutral
  - 🤢 Disgust

### 📊 **Smart Mood Tracking**
- **Automatic Detection**: Capture and analyze your facial expression with one click
- **Confidence Scoring**: Shows how confident the AI is in its detection
- **Emotion Breakdown**: Detailed breakdown of all detected emotions
- **Mood History**: Visual charts showing your mood trends over time

### 💾 **Data Integration**
- **Automatic Saving**: Detected moods are automatically saved to your mood log
- **Source Tracking**: Camera-detected moods are marked with source information
- **Backend Integration**: Uses the existing Python backend for emotion analysis
- **Chart Generation**: Integrated with the existing chart generation system

## How to Use

### 1. **Access the Feature**
- Navigate to the Dashboard
- Click on the "📷 Camera Mood" feature card
- Or use the quick action button "📷 Use camera for mood"

### 2. **Start Camera Analysis**
- Click "📷 Start Camera" to enable your device's camera
- Allow camera permissions when prompted
- Position your face clearly in the camera view

### 3. **Analyze Your Mood**
- Click "🔍 Analyze Mood" to capture and analyze your current expression
- Wait for the AI to process your facial expression
- View the detected emotion and confidence level

### 4. **Save Your Mood**
- Review the detected emotion and confidence score
- Click "💾 Save This Mood" to add it to your mood log
- The mood will be automatically saved with timestamp and source information

## Technical Details

### **Frontend Implementation**
- **React Component**: `CameraMoodTracker` in `App.js`
- **Camera Access**: Uses `navigator.mediaDevices.getUserMedia()`
- **Image Capture**: HTML5 Canvas for frame capture
- **Base64 Encoding**: Converts captured frames to base64 for backend transmission

### **Backend Integration**
- **API Endpoint**: `/analyze_emotion` (POST)
- **Image Processing**: Converts base64 images to 48x48 RGB format
- **AI Model**: Uses pre-trained emotion detection model
- **Response Format**: Returns emotion labels and confidence scores

### **Data Flow**
1. User starts camera → Frontend captures video stream
2. User clicks analyze → Frontend captures frame to canvas
3. Canvas image → Converted to base64 → Sent to backend
4. Backend processes image → AI model predicts emotion
5. Response sent back → Frontend displays results
6. User saves mood → Data stored in mood logs

## Privacy & Security

### **Local Processing**
- Camera feed is only processed locally on your device
- Images are only sent to backend for analysis (not stored)
- No video recording or permanent storage of camera data

### **Data Storage**
- Only mood results are stored (not original images)
- Source information tracks that mood came from camera
- All data follows the same privacy standards as other features

## Requirements

### **Browser Support**
- Modern browsers with camera access support
- HTTPS required for camera access (production)
- WebRTC support for getUserMedia API

### **Backend Requirements**
- Python Flask server running
- Emotion detection model files present
- Required Python packages installed

## Error Handling

### **Camera Access Issues**
- Clear error messages if camera permission is denied
- Fallback instructions for enabling camera access
- Graceful degradation if camera is not available

### **Analysis Failures**
- Retry mechanism for failed analysis
- Clear error messages for backend issues
- Fallback to manual mood entry if needed

## Future Enhancements

### **Planned Features**
- Real-time continuous mood monitoring
- Mood trend analysis with camera data
- Integration with other health metrics
- Advanced emotion detection models
- Batch mood analysis from multiple images

### **Technical Improvements**
- Optimized image processing
- Better error handling and recovery
- Enhanced UI/UX for camera interface
- Performance optimizations

## Troubleshooting

### **Common Issues**

1. **Camera not starting**
   - Check browser permissions
   - Ensure HTTPS in production
   - Try refreshing the page

2. **Analysis failing**
   - Check backend server status
   - Ensure good lighting for face detection
   - Try different facial expressions

3. **Poor detection accuracy**
   - Ensure face is clearly visible
   - Check lighting conditions
   - Try different angles or expressions

### **Support**
- Check browser console for error messages
- Verify backend server is running
- Ensure all required model files are present

---

**Note**: This feature requires camera access and a working backend server. The emotion detection accuracy depends on lighting conditions and facial expression clarity.
