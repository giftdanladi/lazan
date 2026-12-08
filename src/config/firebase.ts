import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import {
  Auth,
  getAuth,
  initializeAuth,
} from 'firebase/auth';
import { Platform } from 'react-native';

export const firebaseConfig = {
  apiKey: "AIzaSyD22gGLYiRaC0EDwHuTWSljqBdsSFUV3_4",
  authDomain: "lazan-3054a.firebaseapp.com",
  projectId: "lazan-3054a",
  storageBucket: "lazan-3054a.firebasestorage.app",
  messagingSenderId: "822907364559",
  appId: "1:822907364559:web:accbbffaaa060d800583ba"
};

// Singleton Firebase App instance
export const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Cross-platform Auth initialization with React Native AsyncStorage persistence
let authInstance: Auth;

if (Platform.OS === 'web') {
  authInstance = getAuth(app);
} else {
  try {
    const getReactNativePersistence = (FirebaseAuth as unknown as {
      getReactNativePersistence?: (storage: typeof AsyncStorage) => any;
    }).getReactNativePersistence;

    if (getReactNativePersistence) {
      authInstance = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } else {
      authInstance = getAuth(app);
    }
  } catch {
    // In dev / Fast Refresh, auth may already be initialized
    authInstance = getAuth(app);
  }
}

export const auth = authInstance;
