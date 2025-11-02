// Fix: Refactored to use Firebase v9 compat library to resolve initialization error.
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import 'firebase/compat/auth';
import { firebaseConfig } from '../firebaseConfig';
import { type ChatMessage, type DashboardData } from '../types';

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

export const onAuthStateChanged = (callback: (user: firebase.User | null) => void) => {
  return auth.onAuthStateChanged(callback);
};

export const signUp = async (email, password, username) => {
  const userCredential = await auth.createUserWithEmailAndPassword(email, password);
  if (userCredential.user) {
      await userCredential.user.updateProfile({
          displayName: username
      });
  }
  return userCredential;
};

export const signIn = (email, password) => {
  return auth.signInWithEmailAndPassword(email, password);
};

export const signInWithGoogle = () => {
  return auth.signInWithPopup(googleProvider);
};

export const signOutUser = () => {
  return auth.signOut();
};


export const saveDiagnosis = async (messages: ChatMessage[], dashboardData: DashboardData, userId: string): Promise<void> => {
  // Check if the API keys are placeholders. If so, don't try to save.
  if (firebaseConfig.apiKey === "YOUR_API_KEY" || firebaseConfig.projectId === "YOUR_PROJECT_ID") {
    console.warn("Firebase config is not set. Skipping save to Firestore. Please update firebaseConfig.ts");
    return;
  }
  
  if (!userId) {
    console.warn("No user is logged in. Skipping save to Firestore.");
    return;
  }
  
  const userDiagnosesCollection = db.collection("users").doc(userId).collection("diagnoses");

  try {
    await userDiagnosesCollection.add({
      chatHistory: messages.map(msg => ({ sender: msg.sender, text: msg.text })),
      diagnosisResult: dashboardData,
      // Fix: Use Firebase server timestamp for consistency.
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    console.log("Diagnosis saved to Firestore successfully for user:", userId);
  } catch (error) {
    console.error("Error saving diagnosis to Firestore:", error);
    // We don't re-throw the error to avoid breaking the user flow.
    // The user should still see their dashboard even if the save fails.
  }
};