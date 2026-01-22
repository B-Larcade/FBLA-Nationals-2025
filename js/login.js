const mobileNav = document.querySelector(".hamburger");
const navbar = document.querySelector(".menubar");
const toggleNav = () => {
  navbar.classList.toggle("active");
  mobileNav.classList.toggle("hamburger-active");
};
mobileNav.addEventListener("click", () => toggleNav());

const firebaseConfig = {
  apiKey: "*",
  authDomain: "*",
  databaseURL: "*",
  projectId: "*",
  storageBucket: "*",
  messagingSenderId: "*",
  appId: "*",
  measurementId: "*",
};


const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth(); 

const messageElement = document.getElementById("message");

auth.onAuthStateChanged(function (user) {
  if (user) {
    messageElement.innerHTML = "Welcome, " + user.email;
    console.log("User signed in:", user.email);
    window.location.href = 'profile.html';
  } else {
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

auth.onAuthStateChanged(function (user) {
  if (user) {
    messageElement.innerHTML = "Welcome, " + user.email;
    console.log("User signed in:", user.email);
    signOutBtn.style.display = "inline-block"; 
  } else {
    messageElement.innerHTML = "No user signed in.";
    console.log("No user signed in.");
    signOutBtn.style.display = "none";
  }
});
