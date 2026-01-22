// Make sure Firebase is initialized here too!
const firebaseConfig = {
  apiKey: "AIzaSyDFLJVLlXKilJJ4i7OJ1ny79hULq6r7bdI",
  authDomain: "fbla-project-1.firebaseapp.com",
  databaseURL: "https://fbla-project-1-default-rtdb.firebaseio.com",
  projectId: "fbla-project-1",
  storageBucket: "fbla-project-1.firebasestorage.app",
  messagingSenderId: "418470677647",
  appId: "1:418470677647:web:47bbc854347a6f317734fa",
  measurementId: "G-9HS0FSG355",
};
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();

auth.onAuthStateChanged(function(user) {
  if (user) {
    // Show user email on profile page
    document.getElementById("profile-email").textContent = user.email;
    // You can also use user.displayName, user.photoURL, etc.
  } else {
    // Redirect to login if not signed in
    window.location.href = "login.html";
  }
});