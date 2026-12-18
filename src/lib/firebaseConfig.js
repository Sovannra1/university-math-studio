// Public Firebase web config, shared by the browser SDK and the server-side checks.
export const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyBA8bmYOkrPoZd36c7EpDBBmeofLR9qj1w",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "ghhh-a4f3d.firebaseapp.com",
  databaseURL:
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
    "https://ghhh-a4f3d.firebaseio.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "ghhh-a4f3d",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "ghhh-a4f3d.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "1035887727801",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    "1:1035887727801:web:ca8c7bec23ed4ffa54f768",
  measurementId:
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-8CMK92JL76",
};
