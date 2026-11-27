// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCUOs8t35r18u-sAh0zsl5K_8fkygAvOjQ",
  authDomain: "match-master-9d877.firebaseapp.com",
  projectId: "match-master-9d877",
  storageBucket: "match-master-9d877.firebasestorage.app",
  messagingSenderId: "452098544065",
  appId: "1:452098544065:web:eef8da3db0811c3100df40",
  measurementId: "G-QX53KEJFQ6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db }; 
