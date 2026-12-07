const form = document.querySelector("#loginForm");
const message = document.querySelector("#message");
const setupStatus = document.querySelector("#setupStatus");
const nameField = document.querySelector("#nameField");
const nameInput = document.querySelector("#name");
const roleField = document.querySelector("#roleField");
const roleInput = document.querySelector("#role");
const confirmField = document.querySelector("#confirmField");
const confirmInput = document.querySelector("#confirmPassword");
const passwordInput = document.querySelector("#password");
const submitButton = document.querySelector("#submitButton");
const accountSwitch = document.querySelector("#accountSwitch");
const accountSwitchText = document.querySelector("#accountSwitchText");
const accountSwitchLink = document.querySelector("#accountSwitchLink");
let setupMode = false;
let signupMode = false;

function setMode(setupRequired) {
  setupMode = setupRequired;
  signupMode = false;
  updateMode();
}

function updateMode() {
  const registering = setupMode || signupMode;
  document.querySelector("#modeEyebrow").textContent = setupMode ? "FIRST-TIME SETUP" : signupMode ? "CREATE ACCOUNT" : "WELCOME BACK";
  document.querySelector("#modeTitle").textContent = setupMode ? "Create your store account" : signupMode ? "Create your account" : "Sign in to your store";
  document.querySelector("#modeIntro").textContent = setupMode
    ? "Set up the Owner account to get started."
    : signupMode
      ? "Create an account and choose Staff, Cashier, Manager, or Customer."
      : "Your shelves are waiting. Let’s get you in.";
  document.querySelector("#noticeTitle").textContent = setupMode ? "Secure account setup" : signupMode ? "Choose your access" : "Secure sign in";
  document.querySelector("#noticeText").textContent = setupMode
    ? "Your password is hashed before it is stored. The first account becomes the store Owner."
    : signupMode
      ? "Create Staff, Cashier, Manager, or Customer accounts with a different email address for each account."
      : "Your password is verified by the server and is never stored in your browser.";
  document.querySelector("#loginFooter").textContent = setupMode
    ? "Your first account will be the store Owner."
    : signupMode
      ? "Staff can also create more Staff logins from Team members. Sign out to create another Customer account."
      : "Sign in with your Owner, Manager, Staff, Cashier, or Customer account.";
  nameField.hidden = !registering;
  nameInput.disabled = !registering;
  nameInput.required = registering;
  roleField.hidden = !signupMode;
  roleInput.disabled = !signupMode;
  roleInput.required = signupMode;
  confirmField.hidden = !registering;
  confirmInput.disabled = !registering;
  confirmInput.required = registering;
  passwordInput.autocomplete = registering ? "new-password" : "current-password";
  submitButton.innerHTML = `${setupMode ? "Create owner account" : signupMode ? "Create account" : "Sign in"} <span>→</span>`;
  accountSwitch.hidden = setupMode;
  accountSwitchText.textContent = signupMode ? "Already have an account?" : "New to MiniMart?";
  accountSwitchLink.textContent = signupMode ? "Sign in" : "Create an account";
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
  const registering = setupMode || signupMode;

  if (registering && password !== String(formData.get("confirmPassword") || "")) {
    message.textContent = "The passwords do not match.";
    confirmInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = registering ? "Creating account…" : "Signing in…";
  try {
    const body = registering
      ? { name, email, password, ...(signupMode ? { role: roleInput.value } : {}) }
      : { email, password };
    const response = await fetch(registering ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    });
    await responseData(response);
    window.location.assign("/");
  } catch (error) {
    message.textContent = friendlyError(error);
    passwordInput.value = "";
    if (registering) confirmInput.value = "";
    passwordInput.focus();
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = `${setupMode ? "Create owner account" : signupMode ? "Create account" : "Sign in"} <span>→</span>`;
  }
});

accountSwitchLink.addEventListener("click", (event) => {
  event.preventDefault();
  signupMode = !signupMode;
  message.textContent = "";
  form.reset();
  updateMode();
  if (signupMode) nameInput.focus();
  else document.querySelector("#email").focus();
});

document.querySelector("#privacyLink").addEventListener("click", (event) => {
  event.preventDefault();
  message.textContent = "Passwords are hashed on the server. Sign-in sessions use an HTTP-only cookie.";
});

checkSetup();
