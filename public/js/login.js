const form = document.querySelector("#loginForm");
const message = document.querySelector("#message");
const setupStatus = document.querySelector("#setupStatus");
const nameField = document.querySelector("#nameField");
const nameInput = document.querySelector("#name");
const confirmField = document.querySelector("#confirmField");
const confirmInput = document.querySelector("#confirmPassword");
const passwordInput = document.querySelector("#password");
const submitButton = document.querySelector("#submitButton");
let setupMode = false;

function setMode(setupRequired) {
  setupMode = setupRequired;
  document.querySelector("#modeEyebrow").textContent = setupRequired ? "FIRST-TIME SETUP" : "WELCOME BACK";
  document.querySelector("#modeTitle").textContent = setupRequired ? "Create your store account" : "Sign in to your store";
  document.querySelector("#modeIntro").textContent = setupRequired ? "Set up the Owner account to get started." : "Your shelves are waiting. Let’s get you in.";
  document.querySelector("#noticeTitle").textContent = setupRequired ? "Secure account setup" : "Secure sign in";
  document.querySelector("#noticeText").textContent = setupRequired
    ? "Your password is hashed before it is stored. The first account becomes the store Owner."
    : "Your password is verified by the server and is never stored in your browser.";
  document.querySelector("#loginFooter").textContent = setupRequired
    ? "Your first account will be the store Owner."
    : "The store Owner manages additional staff accounts.";
  nameField.hidden = !setupRequired;
  nameInput.disabled = !setupRequired;
  nameInput.required = setupRequired;
  confirmField.hidden = !setupRequired;
  confirmInput.disabled = !setupRequired;
  confirmInput.required = setupRequired;
  passwordInput.autocomplete = setupRequired ? "new-password" : "current-password";
  submitButton.innerHTML = `${setupRequired ? "Create owner account" : "Sign in"} <span>→</span>`;
  setupStatus.hidden = true;
  form.hidden = false;
}

async function responseData(response) {
  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (response.status === 404) throw new Error("The account API is not available here. Open MiniMart through its Express server, not Live Server.");
  if (!response.ok) throw new Error(data.error || "The account service could not complete the request.");
  return data;
}

function friendlyError(error) {
  if (error instanceof TypeError) return "Cannot reach MiniMart’s server. Start MongoDB, then run npm start in the project folder.";
  return error instanceof Error ? error.message : "The request could not be completed.";
}

async function checkSetup() {
  try {
    const response = await fetch("/api/auth/setup-status", { headers: { Accept: "application/json" } });
    const data = await responseData(response);
    setMode(Boolean(data.setupRequired));
  } catch (error) {
    setupStatus.textContent = friendlyError(error);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (setupMode && password !== String(formData.get("confirmPassword") || "")) {
    message.textContent = "The passwords do not match.";
    confirmInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = setupMode ? "Creating account…" : "Signing in…";
  try {
    const response = await fetch(setupMode ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(setupMode ? { name, email, password } : { email, password })
    });
    await responseData(response);
    window.location.assign("/");
  } catch (error) {
    message.textContent = friendlyError(error);
    passwordInput.value = "";
    if (setupMode) confirmInput.value = "";
    passwordInput.focus();
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = `${setupMode ? "Create owner account" : "Sign in"} <span>→</span>`;
  }
});

document.querySelector("#privacyLink").addEventListener("click", (event) => {
  event.preventDefault();
  message.textContent = "Passwords are hashed on the server. Sign-in sessions use an HTTP-only cookie.";
});

checkSetup();
