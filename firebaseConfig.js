// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getStorage } from "firebase/storage";
import AsyncStorage from '@react-native-async-storage/async-storage';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDr5pmBmWwBvjih8w3abBgd0f5rny0Sp5U",
  authDomain: "envirolab-6f758.firebaseapp.com",
  projectId: "envirolab-6f758",
  storageBucket: "envirolab-6f758.firebasestorage.app",
  messagingSenderId: "290168422911",
  appId: "1:290168422911:web:275003dd7dda4bd03f27ca"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Forbindelse til Firestore-databasen
export const db = getFirestore(app);

// Brugerlogin og autentificering
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Lagring af billeder og filer
export const storage = getStorage(app);