const API_BASE_URL = "http://localhost:8080";

function getAuthStorageKey(key) {
  return `taskgo.${key}`;
}

function saveAuthSession(authResponse) {
  localStorage.setItem(getAuthStorageKey("token"), authResponse.token);
  localStorage.setItem(getAuthStorageKey("tokenType"), authResponse.tipoToken);
  localStorage.setItem(getAuthStorageKey("user"), JSON.stringify(authResponse.usuario));
}

function getRedirectPage(tipoUsuario) {
  return tipoUsuario === "PROFISSIONAL"
    ? "painel-profissional.html"
    : "painel-cliente.html";
}

function ensureFeedbackElement(loginForm) {
  let feedback = document.getElementById("loginFeedback");

  if (!feedback) {
    feedback = document.createElement("p");
    feedback.id = "loginFeedback";
    feedback.style.marginTop = "12px";
    feedback.style.fontSize = "0.95rem";
    feedback.style.fontWeight = "600";
    loginForm.appendChild(feedback);
  }

  return feedback;
}

function updateFeedback(feedbackElement, message, isError) {
  feedbackElement.textContent = message;
  feedbackElement.style.color = isError ? "#ff7b7b" : "#7be495";
}

async function fazerLogin(event) {
  event.preventDefault();

  const loginForm = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const submitButton = document.getElementById("thq_button_Z0ao");
  const buttonText = submitButton ? submitButton.querySelector("span") : null;
  const feedback = ensureFeedbackElement(loginForm);
  const originalButtonText = buttonText ? buttonText.textContent : "";

  updateFeedback(feedback, "", false);

  if (!emailInput.value.trim() || !passwordInput.value) {
    updateFeedback(feedback, "Preencha e-mail e senha para continuar.", true);
    return;
  }

  try {
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.style.opacity = "0.7";
    }
    if (buttonText) {
      buttonText.textContent = "Autenticando...";
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        senha: passwordInput.value
      })
    });

    const responseBody = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = responseBody.message || responseBody.error || "Nao foi possivel fazer login.";
      throw new Error(message);
    }

    saveAuthSession(responseBody);
    updateFeedback(feedback, "Login realizado com sucesso. Redirecionando...", false);
    window.location.href = getRedirectPage(responseBody.usuario.tipo);
  } catch (error) {
    updateFeedback(feedback, error.message || "Falha ao autenticar na plataforma.", true);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.style.opacity = "1";
    }
    if (buttonText) {
      buttonText.textContent = originalButtonText;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("togglePassword");
  const passwordInput = document.getElementById("password");
  const loginForm = document.getElementById("loginForm");

  if (toggleBtn && passwordInput) {
    toggleBtn.addEventListener("click", () => {
      const isPassword = passwordInput.type === "password";
      passwordInput.type = isPassword ? "text" : "password";

      const icon = isPassword
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575a1 1 0 0 1 0 .696a10.8 10.8 0 0 1-1.444 2.49m-6.41-.679a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 4.446-5.143M2 2l20 20"/></g></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M2.062 12.348a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 19.876 0a1 1 0 0 1 0 .696a10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></g></svg>';

      toggleBtn.innerHTML = icon;
      toggleBtn.setAttribute("aria-label", isPassword ? "Esconder senha" : "Mostrar senha");
    });
  }

  if (loginForm) {
    loginForm.addEventListener(
      "invalid",
      (event) => {
        event.target.classList.add("has-error");
      },
      true
    );

    if (passwordInput) {
      passwordInput.addEventListener("input", () => {
        if (passwordInput.checkValidity()) {
          passwordInput.classList.remove("has-error");
        }
      });
    }

    const emailInput = document.getElementById("email");
    if (emailInput) {
      emailInput.addEventListener("input", () => {
        if (emailInput.checkValidity()) {
          emailInput.classList.remove("has-error");
        }
      });
    }
  }
});
