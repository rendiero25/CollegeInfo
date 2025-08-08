// Script to initialize major categories in Firestore
// Run this once to populate the major-categories metadata

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// Firebase config - replace with your actual config
const firebaseConfig = {
  // Add your firebase config here
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Major categories list
const majorCategories = [
  "Engineering",
  "Computer Science & Technology",
  "Business & Management",
  "Medicine & Health Sciences",
  "Natural Sciences",
  "Social Sciences",
  "Arts & Humanities",
  "Education",
  "Law",
  "Agriculture & Life Sciences",
  "Architecture & Design",
  "Communication & Media",
  "Environmental Studies",
  "Mathematics & Statistics",
  "Psychology",
  "International Relations",
  "Economics",
  "Fine Arts",
  "Music & Performing Arts",
  "Sports & Recreation",
  "Hospitality & Tourism",
  "Public Administration",
  "Nursing",
  "Pharmacy",
  "Dentistry",
  "Veterinary Medicine",
  "Other"
];

async function initializeMajorCategories() {
  try {
    console.log('Initializing major categories...');
    
    const docRef = doc(db, 'metadata', 'major-categories');
    await setDoc(docRef, {
      list: majorCategories,
      updatedAt: new Date(),
      createdAt: new Date()
    });
    
    console.log('Major categories initialized successfully!');
    console.log('Categories added:', majorCategories.length);
    console.log('Categories:', majorCategories);
  } catch (error) {
    console.error('Error initializing major categories:', error);
  }
}

// Run the initialization
initializeMajorCategories();

// Export for use in other scripts
export { majorCategories };
