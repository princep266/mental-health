import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace the following with your app's Firebase project configuration
// See: https://firebase.google.com/docs/web/setup#config-object
const firebaseConfig = {
    apiKey: "AIzaSyCnhK7E_cSBIHza3eAQ1RqLon1QB7sB6RQ",
    authDomain: "mental-c0cd0.firebaseapp.com",
    projectId: "mental-c0cd0",
    storageBucket: "mental-c0cd0.firebasestorage.app",
    messagingSenderId: "705986598545",
    appId: "1:705986598545:web:929ad74f7c9bc1ce23d130",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

export { auth, googleProvider, db };
