# Cooksy — Ingredient-Based Recipe & Meal Planner

**Tagline:** *Your ingredients. Your recipes. Your way.*

Cooksy is a cross-platform mobile application built with **React Native, Expo, TypeScript, and Firebase**. It helps users discover recipes based on ingredients they already have at home, identify missing ingredients, organize weekly meals, and generate unit-aware shopping lists.

---

## 1. Application Objectives
- Reduce household food waste by prioritizing recipes you can cook right now.
- Simplify weekly meal planning (breakfast, lunch, and dinner).
- Automate grocery shopping lists by subtracting available pantry stock.
- Provide secure, cloud-synchronized personal data with real device integrations.

---

## 2. Main Features
- **Authentication & Protected Routes:** Email/password registration, login, logout, and persistent sessions via Firebase Auth + AsyncStorage.
- **My Ingredients (Pantry Management):** Add, search, edit quantities/units, delete items, and capture ingredient photos using **Expo Camera** + **Firebase Storage**.
- **Recipe Discovery & Matching:** Ranks recipes by ingredient match percentage, filters by category and prep/cook time, and clearly highlights available vs. missing/insufficient ingredients.
- **Recipe Details & Favorites:** Full step-by-step instructions, ingredient breakdown, one-tap favorite toggle, and direct scheduling into the Weekly Meal Planner.
- **Weekly Meal Planner:** Assign, replace, or remove breakfast, lunch, and dinner recipes across Monday–Sunday, persisted in Cloud Firestore.
- **Smart Shopping List:** Auto-generates missing ingredients from your Weekly Meal Plan, combines compatible units, subtracts pantry quantities, and supports manual items and check-offs.
- **Remote Push Notifications:** Registers device Expo Push Tokens in Firestore and dispatches real remote push notifications via **Firebase Cloud Functions** and the **Expo Push Service**.

---

## 3. Technology Stack
- **Frontend:** React Native (`0.88.2`), Expo SDK 58, TypeScript, Expo Router, React Context API & Custom Hooks, React Native `StyleSheet`, `@expo/vector-icons`, `expo-image`.
- **Backend & Security:** Firebase Authentication, Cloud Firestore, Firestore Security Rules, Firebase Storage (+ Storage Rules), Firebase Cloud Functions (Node 20 / TypeScript).
- **Device & Build:** `expo-camera`, `expo-notifications`, `expo-device`, `expo-dev-client`, EAS Build, Firebase App Distribution.

---

## 4. Architecture Overview
Cooksy uses a **layered architecture** for clean separation of concerns:
1. **Presentation Layer (`src/app/`, `src/components/`):** Expo Router file-based screens (`(auth)`, `(tabs)`, `recipe/[id]`, `favorites`, `profile`) and reusable UI components (`RecipeCard`, `IngredientItem`, `ShoppingItem`, `SearchBar`, `IngredientCameraModal`).
2. **State & Hooks Layer (`src/context/`, `src/hooks/`):** Focused contexts (`AuthContext`, `PantryContext`, `AppContext`) paired with custom hooks (`useAuth`, `usePantry`, `useAppData`, `useNotifications`).
3. **Services & Algorithms Layer (`src/services/`):** Pure TypeScript business logic (`matchingService.ts`, `shoppingService.ts`, `recipeService.ts`, `storageService.ts`, `notificationService.ts`, `firebase.ts`).
4. **Backend Layer (`functions/`, `firestore.rules`, `storage.rules`):** Server-side Cloud Functions for remote push notifications and backend authorization rules.

---

## 5. Folder Structure
```text
FINAL_MOBILE_DEV/
├── src/
│   ├── app/
│   │   ├── (auth)/            # login.tsx, register.tsx
│   │   ├── (tabs)/            # index.tsx, ingredients.tsx, recipes.tsx, planner.tsx, shopping.tsx
│   │   ├── recipe/[id].tsx    # Recipe Details
│   │   ├── favorites.tsx      # Saved favorite recipes
│   │   ├── profile.tsx        # Profile, notification preferences & remote push test
│   │   └── _layout.tsx        # Root providers & protected route gate
│   ├── components/            # Reusable UI + IngredientCameraModal
│   ├── constants/             # Cooksy theme & sample recipe dataset
│   ├── context/               # AuthContext, PantryContext, AppContext
│   ├── hooks/                 # useAuth, usePantry, useAppData, useNotifications
│   ├── services/              # Firebase client, matching, shopping, storage, notifications
│   └── types/                 # TypeScript interfaces & unit definitions
├── functions/                 # Firebase Cloud Functions (remote push notifications)
├── tests/                     # Automated unit tests for core algorithms
├── firestore.rules            # Cloud Firestore security & ownership rules
├── storage.rules              # Firebase Storage security rules
├── firebase.json              # Firebase CLI deployment configuration
├── eas.json                   # EAS Build profiles (development, preview, production)
├── app.json                   # Expo config & native permissions
└── .env.example               # Template for Firebase client environment variables
```

---

## 6. Authentication & Authorization
- **Authentication (Identity):** Handled by Firebase Authentication (`createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`, `onAuthStateChanged`) with `AsyncStorage` persistence. Unauthenticated users are automatically redirected to `/(auth)/login`.
- **Authorization (Access Control):** Enforced on the **backend** via [firestore.rules](file:///c:/Users/sassy/OneDrive/Bureau/MOBILE%20DEVELOPPMENT/FINAL_MOBILE_DEV/firestore.rules) and [storage.rules](file:///c:/Users/sassy/OneDrive/Bureau/MOBILE%20DEVELOPPMENT/FINAL_MOBILE_DEV/storage.rules). Every private collection (`users/{userId}/pantryItems`, `favorites`, `mealPlans`, `shoppingLists`, `pushTokens`) requires `request.auth != null && request.auth.uid == userId`, preventing cross-user access even outside the app UI.

---

## 7. Cloud Firestore Database Design
- `recipes/{recipeId}` *(read-only for signed-in users)*: Curated recipe catalog.
- `users/{userId}` *(owner only)*: Profile metadata (`displayName`, `email`, `notificationPreferences`).
- `users/{userId}/pantryItems/{itemId}`: `name`, `quantity`, `unit`, `imageUrl`, `updatedAt`.
- `users/{userId}/favorites/{recipeId}`: `recipeId`, `addedAt`.
- `users/{userId}/mealPlans/{planId}`: `dayOfWeek`, `mealType`, `recipeId`, `recipeName`.
- `users/{userId}/shoppingLists/{itemId}`: `name`, `quantity`, `unit`, `isChecked`, `isManual`, `updatedAt`.
- `users/{userId}/pushTokens/{tokenId}`: `expoPushToken`, `platform`, `updatedAt`.

---

## 8. Remote Push Notification Architecture
1. On a physical device, `useNotifications()` requests notification permission and obtains an `ExpoPushToken` via `Notifications.getExpoPushTokenAsync`.
2. The token is stored securely in Firestore under `users/{uid}/pushTokens`.
3. Firebase Cloud Functions (`sendCooksyNotification` callable and `onMealPlanCreated` Firestore trigger) read the user's tokens and dispatch push payloads to the **Expo Push Service** (`https://exp.push.service/api/v2/push/send`), which routes through FCM/APNs.
4. Invalid/expired tokens (`DeviceNotRegistered`) are automatically deleted from Firestore. No Firebase Admin credentials are ever stored in the mobile app.

---

## 9. Device Feature — Expo Camera
From **My Ingredients**, users can tap the camera icon on any ingredient to open `IngredientCameraModal`. It handles runtime camera permissions (including a fallback to device settings if denied), lets users capture and preview a photo, and uploads the JPEG to Firebase Storage (`users/{uid}/ingredients/{itemId}_{timestamp}.jpg`).

---

## 10. Context API & Custom Hooks
State is split into focused contexts rather than one monolithic store:
- `AuthContext` / `useAuth()` — Firebase user session, profile, login/register/logout, auth errors.
- `PantryContext` / `usePantry()` — Real-time Firestore pantry items and CRUD operations.
- `AppContext` / `useAppData()` — Recipes, ranked matches, favorites, meal plans, and shopping list actions.
- `useNotifications()` — Push token registration, tap navigation, and backend test trigger.

---

## 11. Installation & Configuration
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Firebase Web App keys:
   ```bash
   cp .env.example .env
   ```
3. **Add Android Firebase config:**
   Place `google-services.json` in the project root (for Android development builds and FCM).
4. **Deploy Firebase rules & Cloud Functions:**
   ```bash
   npx firebase-tools@latest login
   npx firebase-tools@latest use --add
   npm --prefix functions install
   npx firebase-tools@latest deploy --only firestore:rules,storage,functions
   ```

---

## 12. Running & Building
- **Expo Go (UI & Firestore testing):**
  ```bash
  npx expo start
  ```
- **EAS Development Build (required for Camera + Remote Push Notifications):**
  ```bash
  npx eas-cli@latest login
  npx eas-cli@latest init
  npx eas-cli@latest build --profile development --platform android
  ```
- **Firebase App Distribution:**
  ```bash
  npx firebase-tools@latest appdistribution:distribute path/to/cooksy.apk --app <FIREBASE_ANDROID_APP_ID> --testers "morgueye@daust.org" --release-notes "Cooksy Development Build"
  ```

---

## 13. Testing
- **TypeScript typecheck:**
  ```bash
  npx tsc --noEmit
  ```
- **Core algorithm unit tests (Ingredient Matching & Shopping List):**
  ```bash
  npx tsc src/services/matchingService.ts src/services/shoppingService.ts --ignoreConfig --outDir .expo/test-build --module commonjs --esModuleInterop --target es2022 --skipLibCheck
  node --test tests/algorithms.test.mjs
  ```

---

## 14. Screenshots
*(Add screenshots of Login, Home, My Ingredients with Camera, Discover Recipes, Meal Planner, and Shopping List after running on your device.)*

---

## 15. Known Limitations
- Curated recipes fall back to the built-in 8-recipe dataset if the Firestore `recipes` collection is empty.
- Remote push notifications require a physical Android/iOS device running an EAS Development Build (not supported in Expo Go on Android in SDK 58).
- Deploying Cloud Functions v2 requires a Firebase project on the Blaze plan.
