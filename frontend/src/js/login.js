import { trackEvent } from "./events.js";

function getStoredUserId() {
  return localStorage.getItem("smartshop_user_id");
}

function storeUserId(userId) {
  localStorage.setItem("smartshop_user_id", userId);
}

function normalizeUserId(username) {
  return username.trim().toLowerCase().replace(/\s+/g, "_");
}

function showFeedback(message, isError = false) {
  const feedback = document.getElementById("login-feedback");
  if (!feedback) return;

  feedback.textContent = message;
  feedback.style.color = isError ? "#fca5a5" : "#86efac";
}

async function handleLogin(username, note = "") {
  const normalized = normalizeUserId(username);

  if (!normalized) {
    showFeedback("Please enter a valid username.", true);
    return;
  }

  storeUserId(normalized);

  await trackEvent({
    eventType: "login_attempt",
    page: "/login"
  });

  showFeedback(`Logged in as ${normalized}. Redirecting...`);

  setTimeout(() => {
    window.location.href = "./index.html";
  }, 900);
}

async function handleGuestLogin() {
  const guestId = `guest_${Math.floor(Math.random() * 10000)}`;
  storeUserId(guestId);

  await trackEvent({
    eventType: "login_attempt",
    page: "/login"
  });

  showFeedback(`Continuing as ${guestId}. Redirecting...`);

  setTimeout(() => {
    window.location.href = "./products.html";
  }, 900);
}

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("login-form");
  const guestBtn = document.getElementById("guest-login-btn");
  const usernameInput = document.getElementById("username");

  const existingUser = getStoredUserId();
  if (existingUser && usernameInput) {
    usernameInput.value = existingUser;
  }

  await trackEvent({
    eventType: "page_view",
    page: "/login"
  });

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const formData = new FormData(form);
      const username = String(formData.get("username") || "");
      const note = String(formData.get("device-note") || "");

      await handleLogin(username, note);
    });
  }

  if (guestBtn) {
    guestBtn.addEventListener("click", async () => {
      await handleGuestLogin();
    });
  }
});