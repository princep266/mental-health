# 🔑 API Setup Guide - YouTube & Gemini AI

## Overview
This guide will help you set up the YouTube Data API and Gemini AI API for the MindCare Dashboard enhancements.

---

## 📺 YouTube Data API v3

### **Step 1: Create Google Cloud Project**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Click **"Select a project"** dropdown at the top
4. Click **"New Project"**
5. Enter project name: `MindCare-YouTube`
6. Click **"Create"**

### **Step 2: Enable YouTube Data API**

1. In the Cloud Console, go to **"APIs & Services"** > **"Library"**
2. Search for **"YouTube Data API v3"**
3. Click on it
4. Click **"Enable"**
5. Wait for activation (usually instant)

### **Step 3: Create API Key**

1. Go to **"APIs & Services"** > **"Credentials"**
2. Click **"Create Credentials"** > **"API Key"**
3. Your API key will be created and displayed
4. **Copy the API key** (you'll need it later)
5. (Optional) Click **"Restrict Key"** to add restrictions:
   - **API restrictions**: Select "YouTube Data API v3"
   - **Application restrictions**: Choose based on your needs
6. Click **"Save"**

### **API Key Example**
```
AIzaSyC1234567890abcdefghijklmnopqrstuvwxyz
```

### **Quota Limits**
- **Free tier**: 10,000 units per day
- **Search query**: 100 units per request
- **Approximately**: 100 searches per day
- **Upgrade**: Available for higher limits

---

## 🤖 Gemini AI API

### **Step 1: Access Google AI Studio**

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Accept terms of service if prompted

### **Step 2: Get API Key**

1. Click **"Get API Key"** button
2. Choose:
   - **"Create API key in new project"** (recommended)
   - Or **"Create API key in existing project"**
3. Your API key will be generated
4. **Copy the API key** (you'll need it later)
5. Click **"Done"**

### **API Key Example**
```
AIzaSyD9876543210zyxwvutsrqponmlkjihgfedcba
```

### **Important Notes**
- **Keep your API key secret** - don't share it publicly
- **Don't commit to GitHub** - use environment variables
- **Regenerate if compromised** - you can create new keys anytime

### **Quota Limits**
- **Free tier**: 60 requests per minute
- **Rate limits**: May vary by region
- **Upgrade**: Available for production use

---

## ⚙️ Configuration

### **Option 1: Environment Variables (Recommended)**

#### **Windows (PowerShell)**
```powershell
# Temporary (current session only)
$env:YOUTUBE_API_KEY="your_youtube_api_key_here"
$env:GEMINI_API_KEY="your_gemini_api_key_here"

# Permanent (system-wide)
[System.Environment]::SetEnvironmentVariable("YOUTUBE_API_KEY", "your_key_here", "User")
[System.Environment]::SetEnvironmentVariable("GEMINI_API_KEY", "your_key_here", "User")
```

#### **Linux/Mac (Bash)**
```bash
# Temporary (current session only)
export YOUTUBE_API_KEY="your_youtube_api_key_here"
export GEMINI_API_KEY="your_gemini_api_key_here"

# Permanent (add to ~/.bashrc or ~/.zshrc)
echo 'export YOUTUBE_API_KEY="your_key_here"' >> ~/.bashrc
echo 'export GEMINI_API_KEY="your_key_here"' >> ~/.bashrc
source ~/.bashrc
```

### **Option 2: .env File**

Create a file named `.env` in the `backend` folder:

```env
# YouTube Data API Key
YOUTUBE_API_KEY=AIzaSyC1234567890abcdefghijklmnopqrstuvwxyz

# Gemini AI API Key
GEMINI_API_KEY=AIzaSyD9876543210zyxwvutsrqponmlkjihgfedcba
```

**Important**: Add `.env` to your `.gitignore` file:
```
# .gitignore
.env
*.env
```

### **Option 3: Direct Code (Not Recommended)**

Edit `backend/server.py` (lines 46-47):

```python
YOUTUBE_API_KEY = 'your_youtube_api_key_here'
GEMINI_API_KEY = 'your_gemini_api_key_here'
```

⚠️ **Warning**: Never commit API keys to version control!

---

## 🧪 Testing Your Setup

### **Test YouTube API**

```python
# test_youtube.py
from googleapiclient.discovery import build

YOUTUBE_API_KEY = 'your_key_here'

try:
    youtube = build('youtube', 'v3', developerKey=YOUTUBE_API_KEY)
    
    search_response = youtube.search().list(
        q='relaxing music',
        part='snippet',
        maxResults=3,
        type='video'
    ).execute()
    
    print("✅ YouTube API working!")
    for item in search_response['items']:
        print(f"- {item['snippet']['title']}")
        
except Exception as e:
    print(f"❌ Error: {e}")
```

### **Test Gemini API**

```python
# test_gemini.py
import google.generativeai as genai

GEMINI_API_KEY = 'your_key_here'

try:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-pro')
    
    response = model.generate_content("Say hello!")
    print("✅ Gemini API working!")
    print(f"Response: {response.text}")
    
except Exception as e:
    print(f"❌ Error: {e}")
```

### **Test in MindCare Backend**

Run the backend server:
```bash
cd backend
python server.py
```

Look for these messages:
```
✅ Gemini AI initialized successfully
✅ YouTube API initialized successfully
```

If you see warnings instead:
```
⚠️ Gemini AI initialization failed: ...
⚠️ YouTube API initialization failed: ...
```

Check your API keys and configuration.

---

## 🔍 Troubleshooting

### **YouTube API Issues**

#### **Error: "API key not valid"**
- **Solution**: Double-check your API key
- Make sure you copied it correctly
- Check for extra spaces or characters

#### **Error: "YouTube Data API has not been used"**
- **Solution**: Enable the API in Cloud Console
- Go to APIs & Services > Library
- Search for "YouTube Data API v3"
- Click "Enable"

#### **Error: "Quota exceeded"**
- **Solution**: You've reached the daily limit (10,000 units)
- Wait until the next day (resets at midnight Pacific Time)
- Or upgrade to a paid plan

#### **Error: "Access Not Configured"**
- **Solution**: API restrictions may be too strict
- Go to Cloud Console > Credentials
- Edit your API key
- Remove or adjust restrictions

### **Gemini API Issues**

#### **Error: "Invalid API key"**
- **Solution**: Verify your API key
- Regenerate if necessary
- Check environment variable name

#### **Error: "Rate limit exceeded"**
- **Solution**: You're making too many requests
- Wait a minute and try again
- Implement rate limiting in your code

#### **Error: "Model not found"**
- **Solution**: Check model name
- Use `gemini-pro` for text generation
- Update google-generativeai package

#### **Error: "Import error"**
- **Solution**: Install the package
```bash
pip install google-generativeai
```

### **General Issues**

#### **Environment variables not loading**
- **Windows**: Restart PowerShell/Command Prompt
- **Linux/Mac**: Run `source ~/.bashrc`
- **Python**: Use `python-dotenv` package

#### **Backend not recognizing APIs**
- **Check**: Print statements in server.py
- **Verify**: API initialization messages
- **Test**: Use test scripts above

---

## 🛡️ Security Best Practices

### **1. Never Expose API Keys**
- ❌ Don't commit to GitHub
- ❌ Don't share in screenshots
- ❌ Don't post in forums
- ✅ Use environment variables
- ✅ Use .env files (with .gitignore)

### **2. Restrict API Keys**
- **YouTube**: Restrict to YouTube Data API v3
- **Gemini**: Restrict by IP or referrer
- **Both**: Set usage quotas

### **3. Monitor Usage**
- **YouTube**: Check Cloud Console quotas
- **Gemini**: Monitor AI Studio dashboard
- **Both**: Set up billing alerts

### **4. Rotate Keys Regularly**
- Create new keys periodically
- Delete old unused keys
- Update application configuration

### **5. Use Different Keys**
- **Development**: Separate key for testing
- **Production**: Different key for live app
- **Team**: Individual keys per developer

---

## 📊 API Usage Tracking

### **YouTube API**
- **Dashboard**: [Cloud Console Quotas](https://console.cloud.google.com/apis/api/youtube.googleapis.com/quotas)
- **Metrics**: Requests, errors, latency
- **Alerts**: Set up quota alerts

### **Gemini API**
- **Dashboard**: [AI Studio](https://makersuite.google.com/)
- **Metrics**: Requests per minute, tokens used
- **Limits**: Check current usage

---

## 🚀 Ready to Go!

Once you've completed the setup:

1. ✅ YouTube API key obtained
2. ✅ Gemini API key obtained
3. ✅ Environment variables configured
4. ✅ Backend server recognizes APIs
5. ✅ Test scripts pass

You're ready to use the enhanced MindCare Dashboard! 🎉

---

## 📞 Support

### **YouTube API**
- [Documentation](https://developers.google.com/youtube/v3)
- [Support](https://support.google.com/youtube)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/youtube-api)

### **Gemini API**
- [Documentation](https://ai.google.dev/docs)
- [Community](https://discuss.ai.google.dev/)
- [GitHub Issues](https://github.com/google/generative-ai-python)

### **MindCare**
- Check `DASHBOARD_ENHANCEMENTS.md` for feature details
- Review `backend/server.py` for implementation
- Test with mock data if APIs unavailable

---

## 💡 Pro Tips

1. **Start with mock data**: Test the UI before adding real APIs
2. **Use fallbacks**: The app works without API keys (with limited features)
3. **Monitor quotas**: Set up alerts before hitting limits
4. **Cache responses**: Reduce API calls by caching results
5. **Error handling**: Always have fallback responses
6. **Rate limiting**: Implement delays between requests
7. **Logging**: Track API usage in your application
8. **Documentation**: Keep API keys documented securely

---

**Happy coding! 🎨🤖📺**

