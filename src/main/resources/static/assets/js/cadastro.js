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

function ensureFeedbackElement(form) {
  let feedback = document.getElementById("cadastroFeedback");

  if (!feedback) {
    feedback = document.createElement("p");
    feedback.id = "cadastroFeedback";
    feedback.style.marginTop = "16px";
    feedback.style.fontSize = "0.95rem";
    feedback.style.fontWeight = "600";
    form.appendChild(feedback);
  }

  return feedback;
}

function updateFeedback(feedbackElement, message, isError) {
  feedbackElement.textContent = message;
  feedbackElement.style.color = isError ? "#ff7b7b" : "#7be495";
}

async function fazerCadastro(event) {
  event.preventDefault();

  const form = event.target;
  const nomeInput = document.getElementById("nome");
  const emailInput = document.getElementById("email");
  const senhaInput = document.getElementById("senha");
  const tipoConta = document.querySelector('input[name="tipoConta"]:checked');
  const submitButton = form.querySelector('button[type="submit"]');
  const feedback = ensureFeedbackElement(form);
  const originalButtonHtml = submitButton ? submitButton.innerHTML : "";

  updateFeedback(feedback, "", false);

  if (!nomeInput.value.trim() || !emailInput.value.trim() || !senhaInput.value || !tipoConta) {
    updateFeedback(feedback, "Preencha os campos obrigatorios para criar sua conta.", true);
    return;
  }

  try {
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.style.opacity = "0.7";
      submitButton.innerHTML = 'Criando conta... <i class="fas fa-circle-notch fa-spin"></i>';
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nome: nomeInput.value.trim(),
        email: emailInput.value.trim(),
        senha: senhaInput.value,
        tipo: tipoConta.value === "profissional" ? "PROFISSIONAL" : "CLIENTE",
        telefone: null,
        descricao: null
      })
    });

    const responseBody = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = responseBody.message || responseBody.error || "Nao foi possivel criar sua conta.";
      throw new Error(message);
    }

    saveAuthSession(responseBody);
    updateFeedback(feedback, "Conta criada com sucesso. Redirecionando...", false);
    window.location.href = getRedirectPage(responseBody.usuario.tipo);
  } catch (error) {
    updateFeedback(feedback, error.message || "Falha ao criar conta na plataforma.", true);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.style.opacity = "1";
      submitButton.innerHTML = originalButtonHtml;
    }
  }
}

function mostrarOcultarSenha() {
  const inputSenha = document.getElementById("senha");
  const icone = document.getElementById("togglePassword");

  if (inputSenha.type === "password") {
    inputSenha.type = "text";
    icone.classList.remove("fa-eye");
    icone.classList.add("fa-eye-slash");
  } else {
    inputSenha.type = "password";
    icone.classList.remove("fa-eye-slash");
    icone.classList.add("fa-eye");
  }
}
