# Alas Chiquitanas Mobile App 🚁

Mobile application for fire brigade management and emergency reporting in the Chiquitanía region.

## 🌐 Deployment

### Production Environment
- **Web Application**: [http://brigadas.dasalas.shop/](http://brigadas.dasalas.shop/)
- **API Endpoint**: `http://brigadas.dasalas.shop/api`
- **Status**: ✅ Deployed and operational

### Features Available in Production
- ✅ User authentication (login/logout)
- ✅ Fire incident reporting
- ✅ Animal injury reporting
- ✅ Team management
- ✅ Resource requests (Mochila/Backpack)
- ✅ Real-time updates via Ably
- ✅ Offline mode with sync capabilities
- ✅ Course registration and management

## 🚀 Getting Started

### Mobile App Configuration

The mobile app automatically detects the environment:

- **Development Mode** (`__DEV__ = true`): 
  - Uses local development server
  - URL: `http://10.26.13.223:8000/api`
  - For testing on physical devices or emulators

- **Production Mode** (`__DEV__ = false`):
  - Uses deployed backend
  - URL: `http://brigadas.dasalas.shop/api`
  - For production builds and app store releases

### Testing Credentials

```
Admin Account:
Email: admin@sistema.com
Password: 12345678
```

## 📱 Development Setup

### Prerequisites
- Node.js 18+
- React Native / Expo CLI
- Android Studio or Xcode

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

### Local Development

To use a different local IP for development, update the `DEVELOPMENT_URL` in `src/services/Api.js`:

```javascript
const DEVELOPMENT_URL = 'http://YOUR_IP:8000/api';
```

Common local IPs:
- University network: `10.26.4.139:8000/api`
- Home network: `192.168.1.19:8000/api`
- Android emulator: `10.0.2.2:8000/api`
- iOS simulator: `127.0.0.1:8000/api`

## 🏗️ Architecture

### Key Services
- **API Client** (`src/services/Api.js`): Axios-based HTTP client with authentication
- **Auth Context** (`src/context/AuthContext.tsx`): User authentication state management
- **Ably Service** (`src/services/AblyService.tsx`): Real-time messaging and updates
- **Offline Queue** (`src/services/OfflineQueueService.ts`): Handles offline data sync
- **Report Service** (`src/services/reportService.ts`): Fire and animal report handling

### Tech Stack
- **Frontend**: React Native / Expo
- **Backend**: Laravel (deployed at brigadas.dasalas.shop)
- **Real-time**: Ably
- **Storage**: AsyncStorage
- **HTTP Client**: Axios
- **Maps**: React Native Maps

## 🔧 API Configuration

The API configuration is managed in `src/services/Api.js`:

- Automatic Bearer token authentication
- 10-second request timeout
- Comprehensive error handling (401, 422, 500)
- Response/request interceptors

## 📦 Building for Production

### Android APK

```bash
# Generate production APK
eas build --platform android --profile production
```

### iOS IPA

```bash
# Generate production IPA
eas build --platform ios --profile production
```

> **Note**: Make sure `__DEV__` is set to `false` in production builds to use the deployed backend.

## 🐛 Troubleshooting

### Can't connect to API
- Verify production URL is accessible: `http://brigadas.dasalas.shop/`
- Check network connectivity
- Ensure CORS is properly configured on backend

### Development server issues
- Update `DEVELOPMENT_URL` with correct local IP
- For Android emulator, use `10.0.2.2:8000`
- For physical devices, ensure device and computer are on same network

### Authentication errors
- Clear app storage/cache
- Verify backend session configuration
- Check CSRF token handling

## 📝 Environment Variables

While the app uses `__DEV__` for environment detection, you can add custom configuration:

```javascript
// src/config/environment.js
export const ENV = {
  API_URL: __DEV__ ? DEVELOPMENT_URL : PRODUCTION_URL,
  ABLY_KEY: 'your-ably-key',
  // Add other env vars as needed
};
```

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test on both development and production environments
4. Submit a pull request

## 📄 License

Proprietary - Alas Chiquitanas Project

---

**Deployment Date**: December 14, 2024  
**Version**: 1.0.0  
**Maintained by**: Proyecto PSIII
