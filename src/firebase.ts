import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  setPersistence,
  inMemoryPersistence,
} from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { publicFirebaseConfig } from "./firebase-public-config";
const env = import.meta.env;
export const emulator = env.VITE_USE_EMULATORS === "true";
export const configured =
  emulator ||
  Boolean(
    publicFirebaseConfig.apiKey &&
    publicFirebaseConfig.projectId &&
    publicFirebaseConfig.authDomain &&
    publicFirebaseConfig.appId,
  );
const demoConfig = {
  apiKey: "demo-key",
  authDomain: "demo-bogdanolandia.firebaseapp.com",
  projectId: "demo-bogdanolandia",
  appId: "1:123:web:demo",
};
const app = configured
  ? initializeApp(
      emulator
        ? demoConfig
        : {
            apiKey: env.VITE_FIREBASE_API_KEY || publicFirebaseConfig.apiKey,
            authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || publicFirebaseConfig.authDomain,
            projectId: env.VITE_FIREBASE_PROJECT_ID || publicFirebaseConfig.projectId,
            appId: env.VITE_FIREBASE_APP_ID || publicFirebaseConfig.appId,
          },
    )
  : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
if (auth && db && emulator) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099");
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
export const authReady = auth
  ? setPersistence(auth, inMemoryPersistence)
  : Promise.resolve();
