// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAh7Bp0pUksMQ6gwSAvO1oKTa2Pje518zY",
  authDomain: "dukaan-khaata.firebaseapp.com",
  projectId: "dukaan-khaata",
  storageBucket: "dukaan-khaata.firebasestorage.app",
  messagingSenderId: "71091974606",
  appId: "1:71091974606:web:8efcd20077f614d807bb9f",
  measurementId: "G-G5T3M5X4YP",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { app, analytics, db };
