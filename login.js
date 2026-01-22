const mobileNav = document.querySelector(".hamburger");
const navbar = document.querySelector(".menubar");
const toggleNav = () => {
  navbar.classList.toggle("active");
  mobileNav.classList.toggle("hamburger-active");
};
mobileNav.addEventListener("click", () => toggleNav());

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
// You'll get this config from your Firebase Project Settings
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

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth(); // Get the Auth instance

// Get the message element
const messageElement = document.getElementById("message");

// --- Listen for Authentication State Changes ---
// This function runs whenever the user's sign-in status changes.
auth.onAuthStateChanged(function (user) {
  if (user) {
    // User is signed in.
    messageElement.innerHTML = "Welcome, " + user.email;
    console.log("User signed in:", user.email);
    window.location.href = 'profile.html';
  } else {
    // User is signed out.
    messageElement.innerHTML = "No user signed in.";
    console.log("No user signed in.");
  }
});

const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const signInBtn = document.getElementById("signInBtn");

auth.onAuthStateChanged(function (user) {
  if (user) {
    messageElement.innerHTML = "Welcome, " + user.email;
    console.log("User signed in:", user.email);
  } else {
    messageElement.innerHTML = "No user signed in.";
    console.log("No user signed in.");
  }
});

// Sign in when the button is clicked
signInBtn.addEventListener("click", function () {
  var userEmail = emailInput.value;
  var userPassword = passwordInput.value;

  auth
    .signInWithEmailAndPassword(userEmail, userPassword)
    .then((userCredential) => {
      const user = userCredential.user;
      console.log("signInWithEmailAndPassword successful for:", user.email);
    })
    .catch((error) => {
      const errorMessage = error.message;
      messageElement.innerHTML = "Sign-in Error: " + errorMessage;
      console.error("Sign-in error:", error);
    });
});

// Update the onAuthStateChanged listener to show/hide the sign-out button
auth.onAuthStateChanged(function (user) {
  if (user) {
    messageElement.innerHTML = "Welcome, " + user.email;
    console.log("User signed in:", user.email);
    signOutBtn.style.display = "inline-block"; // Show sign out button
  } else {
    messageElement.innerHTML = "No user signed in.";
    console.log("No user signed in.");
    signOutBtn.style.display = "none"; // Hide sign out button
  }
});
