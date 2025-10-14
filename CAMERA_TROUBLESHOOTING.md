# 📷 Camera Mood Tracker - Troubleshooting Guide

## Common Issues and Solutions

### 1. "Analysis failed. Please try again." Error

This error appears when the backend cannot process the camera image. Here are the common causes and solutions:

#### **Issue: Backend Server Not Running**
**Symptoms:**
- Error message: "Analysis failed"
- Backend terminal shows no activity
- Connection refused errors

**Solution:**
```bash
# Start the backend server
cd backend
python server.py
```

**Verify:**
- Server should show: "🚀 Starting Flask server on port 5000..."
- Visit http://localhost:5000/health to check server status

---

#### **Issue: Model Shape Mismatch**
**Symptoms:**
- Error in terminal: "Input 0 of layer 'conv2d' is incompatible"
- Error mentions shape mismatch (e.g., expected 1 channel, got 3)

**Solution:**
The model expects **grayscale images** (1 channel), not RGB (3 channels). The fix has been applied:

```python
# In backend/server.py - analyze_emotion function
image = image.convert('L')  # Convert to grayscale
image = image.resize((48, 48))
img_array = img_array.reshape(1, 48, 48, 1)  # Grayscale shape
```

**Verify:**
- Restart the backend server after the fix
- Check terminal logs for: "✅ Processed image size: (48, 48), mode: L"

---

#### **Issue: Model Files Missing**
**Symptoms:**
- Error: "Model not loaded"
- Server startup shows: "❌ Error loading model"

**Solution:**
Ensure these files exist in the `backend` folder:
- `emotiondetector.json` - Model architecture
- `emotiondetector.h5` - Model weights

**Verify:**
```bash
cd backend
ls emotiondetector.*
```

---

### 2. Camera Not Starting

#### **Issue: Camera Permissions Denied**
**Symptoms:**
- Error: "Camera access denied"
- Browser shows permission blocked icon

**Solution:**
1. Click the camera icon in browser address bar
2. Select "Allow" for camera access
3. Refresh the page
4. Click "Start Camera" again

**For Chrome:**
- Settings → Privacy and Security → Site Settings → Camera
- Find your site and set to "Allow"

**For Firefox:**
- Click the lock icon → Permissions → Camera → Allow

---

#### **Issue: HTTPS Required**
**Symptoms:**
- Camera works on localhost but not on deployed site
- Error: "getUserMedia is not supported"

**Solution:**
- Camera API requires HTTPS in production
- Use localhost for development (HTTP is allowed)
- For production, ensure SSL certificate is configured

---

### 3. Analysis Takes Too Long

#### **Issue: Slow Backend Response**
**Symptoms:**
- "Analyzing..." message stays for >10 seconds
- Timeout errors

**Solution:**
1. **Check Backend Performance:**
   ```bash
   # Monitor backend logs
   cd backend
   python server.py
   # Watch for processing times
   ```

2. **Optimize Image Size:**
   - Images are resized to 48x48 automatically
   - Ensure good lighting for faster processing

3. **Check System Resources:**
   - Close unnecessary applications
   - Ensure adequate RAM available
   - Check CPU usage

---

### 4. Live Graph Not Updating

#### **Issue: Auto-save Not Enabled**
**Symptoms:**
- Mood detected but graph doesn't update
- No new data points appear

**Solution:**
1. Enable "Auto-save detected moods" toggle (blue toggle)
2. Click "Analyze Mood" again
3. Graph should update immediately

**Verify:**
- Toggle should be blue when enabled
- Check for "Mood saved successfully!" message

---

#### **Issue: Continuous Analysis Not Working**
**Symptoms:**
- Purple toggle enabled but no automatic analysis
- No mood updates every 5 seconds

**Solution:**
1. Ensure camera is started first
2. Enable auto-save toggle (blue)
3. Then enable continuous analysis (purple)
4. Wait 5 seconds for first automatic analysis

**Verify:**
- Both toggles should be enabled
- Terminal should show analysis requests every 5 seconds

---

### 5. Backend Connection Issues

#### **Issue: CORS Errors**
**Symptoms:**
- Browser console shows CORS errors
- "Access-Control-Allow-Origin" errors

**Solution:**
Backend already has CORS enabled:
```python
from flask_cors import CORS
CORS(app)
```

If still having issues:
1. Restart backend server
2. Clear browser cache
3. Check frontend API_BASE URL matches backend

---

#### **Issue: Wrong API URL**
**Symptoms:**
- 404 errors
- "Cannot connect to backend"

**Solution:**
Check `health/src/App.js`:
```javascript
const API_BASE = process.env.REACT_APP_API || 'http://localhost:5000';
```

**Verify:**
- Backend runs on: http://localhost:5000
- Frontend runs on: http://localhost:3000
- API calls go to port 5000

---

### 6. Testing the Backend

#### **Quick Test:**
```bash
cd backend
python test_emotion_api.py
```

**Expected Output:**
```
🧪 Testing emotion analysis API...
📤 Sending request to: http://localhost:5000/analyze_emotion
📥 Response status: 200
✅ Success!
   Detected emotion: neutral
   Confidence: 45.2%
```

---

### 7. Debugging Steps

#### **Step 1: Check Backend Logs**
```bash
cd backend
python server.py
# Watch for:
# ✅ Model loaded successfully
# 🚀 Starting Flask server on port 5000...
```

#### **Step 2: Test API Endpoint**
```bash
# In a new terminal
cd backend
python test_emotion_api.py
```

#### **Step 3: Check Browser Console**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for errors in red
4. Check Network tab for failed requests

#### **Step 4: Verify Image Processing**
Backend logs should show:
```
📷 Received emotion analysis request
🔄 Decoding image...
📐 Original image size: (640, 480), mode: RGB
✅ Processed image size: (48, 48), mode: L
🔢 Array shape: (1, 48, 48, 1), dtype: float32
🧠 Making prediction...
✅ Detected emotion: happy (75.3% confidence)
```

---

### 8. Common Error Messages

| Error Message | Cause | Solution |
|--------------|-------|----------|
| "Analysis failed" | Backend not responding | Start backend server |
| "Camera access denied" | Permissions not granted | Allow camera in browser |
| "Model not loaded" | Model files missing | Check emotiondetector.json/.h5 exist |
| "Shape mismatch" | RGB instead of grayscale | Update server.py (already fixed) |
| "Connection refused" | Backend not running | Start server: `python server.py` |
| "Timeout" | Server too slow | Check system resources |

---

### 9. Performance Optimization

#### **For Better Accuracy:**
1. **Good Lighting:** Ensure face is well-lit
2. **Clear Face:** Position face clearly in camera
3. **Neutral Background:** Avoid busy backgrounds
4. **Stable Position:** Keep face steady during analysis

#### **For Faster Processing:**
1. **Close Other Apps:** Free up system resources
2. **Good Internet:** Ensure stable connection
3. **Updated Browser:** Use latest browser version
4. **Restart Services:** Restart both frontend and backend

---

### 10. Still Having Issues?

#### **Collect Debug Information:**
1. **Backend Logs:**
   - Copy full terminal output from backend
   - Include error messages and stack traces

2. **Browser Console:**
   - Open DevTools (F12)
   - Copy Console errors
   - Check Network tab for failed requests

3. **System Information:**
   - Operating System
   - Browser version
   - Python version: `python --version`
   - Node version: `node --version`

4. **File Verification:**
   ```bash
   # Check all required files exist
   ls backend/emotiondetector.*
   ls backend/server.py
   ls health/src/App.js
   ```

---

## Quick Reference Commands

```bash
# Start Backend
cd backend
python server.py

# Start Frontend
cd health
npm start

# Test Backend API
cd backend
python test_emotion_api.py

# Check Server Status
curl http://localhost:5000/health

# View Backend Logs
# Watch terminal where server.py is running
```

---

## Success Indicators

✅ **Backend Working:**
- Server shows: "🚀 Starting Flask server on port 5000..."
- Visit http://localhost:5000/health shows status
- Test script shows: "✅ Success!"

✅ **Frontend Working:**
- Camera feed appears when started
- Analyze button triggers backend request
- Graph updates when mood is saved

✅ **Integration Working:**
- Backend logs show: "📷 Received emotion analysis request"
- Mood detected with confidence score
- Graph updates with new data point
- Statistics update in real-time

---

**Need More Help?**
Check the backend terminal logs and browser console for specific error messages!
