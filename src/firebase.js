import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase 配置
const firebaseConfig = {
  apiKey: "AIzaSyCkJmn91nOgJ-DQzG0FaSBhrshzPScnYpE",
  authDomain: "bangkok1127-fe8e2.firebaseapp.com",
  projectId: "bangkok1127-fe8e2",
  storageBucket: "bangkok1127-fe8e2.firebasestorage.app",
  messagingSenderId: "739765521984",
  appId: "1:739765521984:web:a8afd293c030f8bb6299a5",
  measurementId: "G-BF3KE1EYVY"
};

// 初始化 Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };