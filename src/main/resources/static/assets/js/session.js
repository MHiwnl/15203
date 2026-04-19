const TASKGO_STORAGE_PREFIX = "taskgo.";

function getTaskgoStorageKey(key) {
  return `${TASKGO_STORAGE_PREFIX}${key}`;
}

function getStoredUser() {
  const rawUser = localStorage.getItem(getTaskgoStorageKey("user"));
  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch (error) {
    clearTaskgoSession();
    return null;
  }
}

function getStoredToken() {
  return localStorage.getItem(getTaskgoStorageKey("token"));
}

function getAuthHeaders(includeJsonContentType = false) {
  const headers = {};
  const token = getStoredToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (includeJsonContentType) {
    headers["Content-Type"] = "application/json";
  }

  return headers;
}

function clearTaskgoSession() {
  localStorage.removeItem(getTaskgoStorageKey("token"));
  localStorage.removeItem(getTaskgoStorageKey("tokenType"));
  localStorage.removeItem(getTaskgoStorageKey("user"));
}

function redirectToLogin() {
  window.location.href = "login.html";
}

function getFirstName(fullName) {
  if (!fullName) {
    return "";
  }

  return fullName.trim().split(/\s+/)[0];
}

function getUserInitials(fullName) {
  if (!fullName) {
    return "U";
  }

  const parts = fullName.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0).toUpperCase()).join("");
}

function attachLogoutHandlers() {
  document.querySelectorAll(".logout-btn").forEach((logoutButton) => {
    logoutButton.addEventListener("click", (event) => {
      event.preventDefault();
      clearTaskgoSession();
      redirectToLogin();
    });
  });
}

function applyTextIfElementExists(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

function applyValueIfElementExists(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.value = value;
  }
}

function applyClientSession(user) {
  const firstName = getFirstName(user.nome);
  applyTextIfElementExists("clientGreetingName", `${firstName}!`);
  applyTextIfElementExists("clientProfileName", user.nome);
  applyValueIfElementExists("clientConfigName", user.nome);
}

function applyProfessionalSession(user) {
  applyTextIfElementExists("professionalGreetingName", `Ola, ${user.nome}!`);
  applyValueIfElementExists("professionalConfigName", user.nome);

  const profileContainer = document.getElementById("headerProfilePic");
  if (profileContainer && !profileContainer.querySelector("img")) {
    profileContainer.innerHTML = `<span>${getUserInitials(user.nome)}</span>`;
  }
}

function enforceSession() {
  const requiredRole = document.body.dataset.authRole;
  const user = getStoredUser();
  const token = getStoredToken();

  if (!requiredRole) {
    attachLogoutHandlers();
    return;
  }

  if (!token || !user) {
    redirectToLogin();
    return;
  }

  if (user.tipo !== requiredRole) {
    window.location.href = user.tipo === "PROFISSIONAL"
      ? "painel-profissional.html"
      : "painel-cliente.html";
    return;
  }

  if (requiredRole === "CLIENTE") {
    applyClientSession(user);
  }

  if (requiredRole === "PROFISSIONAL") {
    applyProfessionalSession(user);
  }

  attachLogoutHandlers();
}

document.addEventListener("DOMContentLoaded", enforceSession);
