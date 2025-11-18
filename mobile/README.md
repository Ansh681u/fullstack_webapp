# Eduzap Mobile App (React Native + Expo)

Mobile application built with React Native and Expo for submitting delivery requests.

## 🚀 Quick Start

```bash
npm install
npm start
```

## 📱 Running the App

### On Android Emulator:
```bash
npm run android
```

### On iOS Simulator (macOS only):
```bash
npm run ios
```

### On Physical Device:
1. Install Expo Go app from Play Store / App Store
2. Run `npm start`
3. Scan QR code with Expo Go app

## ⚙️ Configuration

**Update Backend URL in `services/api.js`:**

```javascript
// Change this to your backend server IP
const API_URL = 'http://192.168.1.100:5000/api';  // Local network
// Or for Android emulator
const API_URL = 'http://10.0.2.2:5000/api';       // Android special IP
// Or for Mac iOS simulator
const API_URL = 'http://localhost:5000/api';      // Direct localhost
```

## 📋 Features

### Form Fields
1. **User Name** - Text input
2. **Phone Number** - 10-digit validation
3. **Request Title** - Multi-line text input
4. **Image** - Photo library picker

### Functionality
- ✅ Image selection and preview
- ✅ Form validation
- ✅ Success/error messages
- ✅ Loading indicators during submission
- ✅ Auto-clear form on success
- ✅ Base64 image conversion

## 🎨 UI/UX Components

### Screens
- `RequestForm.js` - Main submission form

### Styling
- Mobile-first responsive design
- Accent colors:
  - Primary: #007AFF (blue)
  - Success: #4CAF50 (green)
  - Background: #f5f5f5 (light gray)

## 📦 Dependencies

- **expo**: Development platform and tools
- **expo-image-picker**: Photo library access
- **react**: UI framework
- **react-native**: Mobile framework
- **axios**: HTTP client

## 🔐 Permissions Required

### Android
```xml
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.CAMERA" />
```

### iOS
```xml
<key>NSPhotoLibraryUsageDescription</key>
<string>The app accesses your photos to let you share them with other users.</string>
<key>NSCameraUsageDescription</key>
<string>The app uses the camera to let you take photos.</string>
```

These are configured in `app.json` plugins.

## 📡 API Integration

### Submit Request
```javascript
import { submitRequest } from '../services/api';

const requestData = {
  name: "John Doe",
  phone: "9876769898",
  title: "Mathematics Book",
  image: "base64-image-string",
  timestamp: "2025-08-31T10:30:00Z"
};

const response = await submitRequest(requestData);
```

### Error Handling
```javascript
try {
  const response = await submitRequest(data);
  // Success: Show message
} catch (error) {
  // Error: Display error.error or error.message
  Alert.alert('Error', error.error);
}
```

## 📁 File Structure

```
mobile/
├── screens/
│   └── RequestForm.js     # Main form screen
├── services/
│   └── api.js             # API client
├── App.js                 # Root component
├── app.json               # Expo config
├── package.json
└── README.md
```

## 🧪 Testing the App

1. **Valid Submission:**
   - Name: "John Doe"
   - Phone: "9876769898"
   - Title: "RS Agrawal Maths Book"
   - Image: Optional

2. **Validation Errors:**
   - Empty name → "Please enter your name"
   - Invalid phone → "Phone number must be 10 digits"
   - Empty title → "Please enter the request title"

3. **Network Errors:**
   - Backend unavailable → "Failed to submit request"

## 🎯 Form Validation

### Client-side Validation:
```javascript
- Name: Must be non-empty string
- Phone: Exactly 10 digits (0-9)
- Title: Must be non-empty string
- Image: Optional, auto-converted to base64
```

## 🖼️ Image Handling

**Supported Formats:**
- JPEG, PNG, GIF, WebP

**Processing:**
1. User selects image
2. Image picker compresses to quality 0.7
3. Converts to base64
4. Sends with request payload

**Size Considerations:**
- Average image size: 50-200KB
- Base64 overhead: ~33% larger
- Recommended image dimensions: 400x300px

## 🔧 Debugging

**Enable Debug Logging:**
```javascript
import axios from 'axios';

apiClient.interceptors.response.use(
  response => {
    console.log('API Response:', response.data);
    return response;
  },
  error => {
    console.error('API Error:', error);
    throw error;
  }
);
```

**View Network Requests:**
- Use Expo DevTools (Shift+M in Expo Go app)
- Check React Native Debugger

## 🚀 Building for Production

### Android APK/AAB:
```bash
eas build --platform android
```

### iOS IPA:
```bash
eas build --platform ios
```

**Prerequisites:**
- EAS CLI installed: `npm install -g eas-cli`
- Expo account created
- App configured in `app.json`

## 📊 Performance Tips

1. **Compress Images**: Average size should be <200KB
2. **Debounce Input**: Phone input already formatted
3. **Loading States**: Show spinner during submission
4. **Error Recovery**: Allow retry on failure

## 🐛 Common Issues

**Issue**: Network request fails
- **Solution**: Ensure backend is running and URL is correct

**Issue**: Image picker doesn't open
- **Solution**: Grant permissions in device settings

**Issue**: Form submission hangs
- **Solution**: Check network connectivity and backend logs

**Issue**: Android emulator can't reach backend
- **Solution**: Use `http://10.0.2.2:5000/api` for Android emulator

## 📚 Useful Commands

```bash
# Clean dependencies
rm -rf node_modules && npm install

# Clear cache
npm start -- --clear

# View Expo logs
expo logs

# Eject from Expo (⚠️ Not reversible)
expo eject
```

---

**Mobile app ready to deliver! 📱**
