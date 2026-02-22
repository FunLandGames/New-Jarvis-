import { getDatabase, ref, set } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-database.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

const db = window.firebaseDB;
const auth = window.firebaseAuth;

let recognition;
let isListening = false;
let userName;

const chatDiv = document.getElementById("chat");
const voiceSelect = document.getElementById("voiceSelect");

// Populate voices
function populateVoices() {
  const voices = window.speechSynthesis.getVoices();
  voiceSelect.innerHTML = "";
  voices.forEach(v => {
    const option = document.createElement("option");
    option.value = v.name;
    option.text = `${v.name} (${v.lang})`;
    voiceSelect.appendChild(option);
  });
}
populateVoices();
window.speechSynthesis.onvoiceschanged = populateVoices;

// Speak function
function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  const selectedVoice = voiceSelect.value;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(v => v.name === selectedVoice);
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

// Chat functions
function addMessage(sender, text) {
  const p = document.createElement("p");
  p.textContent = text;
  p.className = sender === "You" ? "user-msg" : "ai-msg";
  chatDiv.appendChild(p);
  chatDiv.scrollTop = chatDiv.scrollHeight;
}

// Send text
export function sendText() {
  const input = document.getElementById("textInput");
  const text = input.value.trim();
  if (!text) return;
  addMessage("You", text);
  input.value = "";

  // Simple AI response
  let reply = "I am Jarvis. You said: " + text;
  addMessage("Jarvis", reply);
  speak(reply);
}

// Login/signup
export function signup() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  createUserWithEmailAndPassword(auth, email, password)
    .then(userCredential => {
      alert("User created! Login now.");
    })
    .catch(error => alert(error.message));
}

export function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  signInWithEmailAndPassword(auth, email, password)
    .then(userCredential => {
      userName = email.split("@")[0];
      document.getElementById("auth-section").style.display = "none";
      document.getElementById("chat-section").style.display = "block";
      addMessage("Jarvis", `Hello ${userName}, I am ready!`);
      speak(`Hello ${userName}, I am ready!`);
    })
    .catch(error => alert(error.message));
}

export function logout() {
  signOut(auth).then(() => {
    document.getElementById("auth-section").style.display = "block";
    document.getElementById("chat-section").style.display = "none";
  });
}

// Mic commands
export function startListening() {
  if (!("webkitSpeechRecognition" in window)) {
    alert("Speech Recognition not supported");
    return;
  }
  recognition = new webkitSpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = "en-US";
  recognition.start();
  isListening = true;

  recognition.onresult = (event) => {
    const transcript = event.results[event.results.length-1][0].transcript.trim();
    addMessage("You", transcript);
    sendText(transcript);
  };
}

export function stopListening() {
  if (recognition && isListening) {
    recognition.stop();
    isListening = false;
  }
}

export function stopSpeaking() {
  window.speechSynthesis.cancel();
}