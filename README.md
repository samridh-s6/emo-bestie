# Emo-Bestie

**Emo-Bestie** is a context-aware mental health and wellness companion that connects with smartwatches. It reads your heart rate, HRV, and movement in real-time to understand your emotions and context, providing interventions when needed (e.g., calming music or alerting emergency contacts).

## Tech Stack
- Frontend: React Native (TypeScript)
- Navigation: React Navigation
- UI Elements: `react-native-vector-icons`, Custom Theme.

## Getting Started

### Prerequisites
- Node.js
- Android Studio / Xcode

### Installation
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Add a `.env` file containing your environment variables (like `GEMINI_API_KEY`).

### Running the App
- For Android: `npm run android`
- For iOS: `npm run ios` (ensure you run `cd ios && pod install` first)

## Implementation Status
- [x] Initialized project with React Native & TypeScript.
- [x] Full Navigation Stack Setup.
- [x] SplashScreen with emoji pulse animation.
- [x] Onboarding screens configured and connected to AsyncStorage.
- [x] Core App Theming (Colors and Typography).
