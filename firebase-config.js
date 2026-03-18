const firebaseConfig = {
    apiKey: "AIzaSyB1oavHxEt1h74wPDKH7idFnlUt9bouDWY",
    authDomain: "dyfi-35e93.firebaseapp.com",
    projectId: "dyfi-35e93",
    storageBucket: "dyfi-35e93.firebasestorage.app",
    messagingSenderId: "633623018411",
    appId: "1:633623018411:web:7d506bcc676ca1c66370ee"
};

let db;
let firebaseInitialized = false;

function initializeFirebase() {
    try {
        if (typeof firebase === 'undefined') {
            console.warn("Firebase SDK not loaded yet, retrying...");
            setTimeout(initializeFirebase, 100);
            return;
        }

        if (!firebase.apps || !firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }

        db = firebase.firestore();
        firebaseInitialized = true;
        console.log("✓ Firebase initialized successfully");
        console.log("✓ Firestore database connected");
        console.log("Database instance:", db ? "Available" : "Not available");
    } catch (error) {
        console.error("✗ Firebase initialization error:", error);
        console.error("Error message:", error.message);
    }
}

document.addEventListener('DOMContentLoaded', initializeFirebase);
window.addEventListener('load', initializeFirebase);
