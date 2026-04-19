const PROFILE_API_BASE_URL = "http://localhost:8080/api/account";

function getAddressApiBaseUrl(userId) {
  return `${PROFILE_API_BASE_URL}/${userId}/enderecos`;
}

async function loadUserProfile() {
  const user = getStoredUser();
  const token = getStoredToken();

  if (!user || !token) {
    redirectToLogin();
    return;
  }

  try {
    const response = await fetch(`${PROFILE_API_BASE_URL}/${user.id}`, {
      method: "GET",
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error("Falha ao carregar perfil do usuario");
    }

    const profileData = await response.json();
    fillProfileForm(profileData);
    updateProfileHeader(profileData);
    updateProfileImage(profileData);
    loadActiveSessions();

    localStorage.setItem(
      getTaskgoStorageKey("user"),
      JSON.stringify(profileData)
    );

    await loadAddresses();
  } catch (error) {
    console.error("Erro ao carregar perfil:", error);
    showToast("Erro ao carregar dados do perfil", "error");
  }
}

function fillProfileForm(userData) {
  applyValueIfPresent("clientConfigName", userData.nome || "");
  applyValueIfPresent("professionalConfigName", userData.nome || "");
  applyValueIfPresent("professionalCPF", userData.cpf || "");
  syncBirthDateFields(userData.dataNascimento || "");
  applyValueIfPresent("professionalEmail", userData.email || "");
  applyValueIfPresent("professionalCEP", userData.cep || "");
  applyValueIfPresent("professionalPixKey", userData.chavePix || "");

  const emailInputs = document.querySelectorAll("input[type='email']");
  emailInputs.forEach((input) => {
    input.value = userData.email || "";
  });

  const phoneInput = document.querySelector("input[type='text'][placeholder*='XXXX']");
  if (phoneInput) {
    phoneInput.value = userData.telefone || "";
  }

  const textareas = document.querySelectorAll("textarea");
  textareas.forEach((textarea) => {
    textarea.value = userData.descricao || "";
  });

  const cityInput = document.getElementById("professionalCity");
  if (cityInput) {
    cityInput.value = formatCityState(userData.cidade || "", userData.estado || "");
  }

  if (userData.cep) {
    syncLocationWithCep(userData.cep, { silent: true, overwrite: true });
  }

  const radiusInput = document.getElementById("professionalRadius");
  if (radiusInput) {
    const radius = userData.raioAtendimento || 0;
    radiusInput.value = radius;
    const radiusDisplay = document.getElementById("radiusDisplay");
    if (radiusDisplay) {
      radiusDisplay.textContent = `${radius} km`;
    }
  }

  const pixTypeSelect = document.getElementById("professionalPixType");
  if (pixTypeSelect) {
    pixTypeSelect.value = userData.tipoChavePix || "cpf";
  }
}

function updateProfileImage(userData) {
  const avatarId = (userData.id % 70) || 1;
  const imageUrl = `https://i.pravatar.cc/150?img=${avatarId}`;

  document.querySelectorAll("img[alt*='Avatar'], #clientProfileImage, #clientHeaderProfileImage")
    .forEach((img) => {
      img.src = imageUrl;
    });
}

function loadActiveSessions() {
  const sessionsContainer = document.getElementById("sessionsContainer");
  if (!sessionsContainer) {
    return;
  }

  sessionsContainer.innerHTML = `
    <div class="st-session-item">
      <div style="display: flex; align-items: center; gap: 12px;">
        <i class="fas fa-desktop st-session-icon"></i>
        <div>
          <h4 style="font-size: 14px; color: white; margin-bottom: 2px;">Windows PC <span class="st-badge-current">ATUAL</span></h4>
          <p style="font-size: 11px; color: var(--text-muted);">Sessao ativa no navegador atual</p>
        </div>
      </div>
    </div>
  `;
}

function updateProfileHeader(userData) {
  const firstName = getFirstName(userData.nome || "Usuario");
  applyTextIfPresent("clientGreetingName", `${firstName}!`);
  applyTextIfPresent("clientProfileName", userData.nome || "Usuario");
  applyTextIfPresent("professionalHeaderName", userData.nome || "Profissional");
  updateGreetingLocation(userData);
}

async function loadAddresses() {
  const user = getStoredUser();
  const listContainer = getAddressListContainer();

  if (!user || !listContainer) {
    return;
  }

  try {
    const response = await fetch(getAddressApiBaseUrl(user.id), {
      method: "GET",
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error("Erro ao carregar enderecos");
    }

    const addresses = await response.json();
    renderAddresses(addresses);
    updateGreetingLocation(getStoredUser(), addresses);
  } catch (error) {
    console.error("Erro ao carregar enderecos:", error);
    renderAddresses([]);
  }
}

function updateGreetingLocation(userData, addresses = []) {
  const locationElement = document.querySelector(".header-location");
  if (!locationElement) {
    return;
  }

  const preferredAddress = Array.isArray(addresses)
    ? addresses.find((address) => address?.padrao) || addresses[0]
    : null;
  const city = preferredAddress?.cidade || userData?.cidade || "";
  const state = preferredAddress?.estado || userData?.estado || "";
  const locationText = [city, state].filter(Boolean).join(", ");

  locationElement.innerHTML = `<i class="fas fa-map-marker-alt" style="color: var(--primary-blue);"></i> ${escapeHtml(locationText || "Local nao definido")}`;
}

function getAddressListContainer() {
  return document.getElementById("clientAddressesList")
    || document.querySelector(".st-card .st-address-item")?.parentElement
    || null;
}

function renderAddresses(addresses) {
  const listContainer = getAddressListContainer();
  if (!listContainer) {
    return;
  }

  if (!addresses.length) {
    listContainer.innerHTML = `
      <div class="st-address-item default">
        <div style="display: flex;">
          <div class="st-address-icon"><i class="fas fa-map-marker-alt"></i></div>
          <div>
            <h4 style="font-size: 15px; color: white; margin-bottom: 4px;">Nenhum endereco salvo</h4>
            <p style="color: var(--text-gray); font-size: 13px; line-height: 1.4;">Clique em "Novo" para cadastrar um endereco.</p>
          </div>
        </div>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = addresses.map((address) => {
    const iconClass = /comercial|empresa|escritorio/i.test(address.tipo) ? "fa-building" : "fa-home";
    const defaultBadge = address.padrao
      ? `<span style="background: var(--primary-blue); color: white; font-size: 9px; padding: 2px 6px; border-radius: 4px; font-weight: 800;">PADRAO</span>`
      : "";
    const complemento = address.complemento ? ` - ${address.complemento}` : "";
    const bairro = address.bairro ? `${address.bairro}, ` : "";
    const safeAddress = encodeURIComponent(JSON.stringify(address));

    return `
      <div class="st-address-item ${address.padrao ? "default" : ""}" style="flex-wrap: wrap; justify-content: space-between; align-items: stretch;">
        <div class="st-address-main">
          <div class="st-address-icon"><i class="fas ${iconClass}"></i></div>
          <div>
            <h4 style="font-size: 15px; color: white; margin-bottom: 4px; display: flex; align-items: center; gap: 8px;">${escapeHtml(address.tipo)} ${defaultBadge}</h4>
            <p style="color: var(--text-gray); font-size: 13px; line-height: 1.4;">${escapeHtml(address.logradouro)}, ${escapeHtml(address.numero)}${escapeHtml(complemento)}<br>${escapeHtml(`${bairro}${address.cidade} - ${address.estado}`)}</p>
          </div>
        </div>
        <button type="button" class="btn-address-cta" onclick="openAddressModal('${safeAddress}')">
          <span class="btn-address-cta-copy">
            <i class="fas fa-pen-to-square"></i>
            <span class="btn-address-label">
              <strong>Editar endereco</strong>
              <span>Atualize os dados deste local</span>
            </span>
          </span>
          <i class="fas fa-chevron-right btn-address-arrow"></i>
        </button>
      </div>
    `;
  }).join("");

  enhanceAddressButtons();
}

function openAddressModal(serializedAddress) {
  const address = serializedAddress ? JSON.parse(decodeURIComponent(serializedAddress)) : null;
  const storedUser = getStoredUser();
  closeAddressModal();

  document.body.insertAdjacentHTML("beforeend", `
    <div class="modal-overlay" id="addressModalOverlay" onclick="if(event.target.id==='addressModalOverlay'){closeAddressModal();}" style="display:flex;">
      <div class="modal-content" style="max-width: 560px; width: calc(100% - 32px);">
        <button class="close-modal" type="button" onclick="closeAddressModal()"><i class="fas fa-times"></i></button>
        <h2 style="font-size: 22px; font-weight: 800; color: white; margin-bottom: 24px;">${address ? "Editar Endereco" : "Novo Endereco"}</h2>
        <form id="addressForm" onsubmit="saveAddress(event)">
          <input type="hidden" id="addressId" value="${address?.id || ""}">
          <div class="st-input-group">
            <label>Tipo</label>
            <input type="text" class="st-input" id="addressTipo" placeholder="Residencia, Comercial..." value="${escapeAttribute(address?.tipo || "")}">
          </div>
          <div class="st-input-group">
            <label>CEP</label>
            <input type="text" class="st-input" id="addressCepLookup" inputmode="numeric" maxlength="9" placeholder="00000-000" value="${escapeAttribute(storedUser?.cep || "")}">
          </div>
          <div style="display:grid; grid-template-columns: 1fr 120px; gap: 16px;">
            <div class="st-input-group">
              <label>Logradouro</label>
              <input type="text" class="st-input" id="addressLogradouro" value="${escapeAttribute(address?.logradouro || "")}">
            </div>
            <div class="st-input-group">
              <label>Numero</label>
              <input type="text" class="st-input" id="addressNumero" value="${escapeAttribute(address?.numero || "")}">
            </div>
          </div>
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="st-input-group">
              <label>Complemento</label>
              <input type="text" class="st-input" id="addressComplemento" value="${escapeAttribute(address?.complemento || "")}">
            </div>
            <div class="st-input-group">
              <label>Bairro</label>
              <input type="text" class="st-input" id="addressBairro" value="${escapeAttribute(address?.bairro || "")}">
            </div>
          </div>
          <div style="display:grid; grid-template-columns: 1fr 110px; gap: 16px;">
            <div class="st-input-group">
              <label>Cidade</label>
              <input type="text" class="st-input" id="addressCidade" value="${escapeAttribute(address?.cidade || "")}">
            </div>
            <div class="st-input-group">
              <label>Estado</label>
              <input type="text" class="st-input" id="addressEstado" maxlength="2" value="${escapeAttribute(address?.estado || "")}">
            </div>
          </div>
          <label style="display:flex; align-items:center; gap: 10px; margin: 8px 0 20px; color: var(--text-gray);">
            <input type="checkbox" id="addressPadrao" ${address?.padrao ? "checked" : ""}>
            Definir como endereco padrao
          </label>
          <button class="btn-primary" type="submit" style="width:100%;">Salvar Endereco</button>
        </form>
      </div>
    </div>
  `);

  initAddressCepLookup();
}

function closeAddressModal() {
  document.getElementById("addressModalOverlay")?.remove();
}

function initAddressCepLookup() {
  const cepInput = document.getElementById("addressCepLookup");
  if (!cepInput) {
    return;
  }

  cepInput.addEventListener("input", () => {
    cepInput.value = formatCep(cepInput.value);

    if (normalizeCep(cepInput.value).length === 8) {
      syncAddressFormWithCep(cepInput.value, { silent: true });
    }
  });

  cepInput.addEventListener("blur", () => {
    syncAddressFormWithCep(cepInput.value);
  });

  if (normalizeCep(cepInput.value).length === 8) {
    syncAddressFormWithCep(cepInput.value, { silent: true, overwrite: false });
  }
}

async function syncAddressFormWithCep(cepValue, options = {}) {
  const normalizedCep = normalizeCep(cepValue);
  const logradouroInput = document.getElementById("addressLogradouro");
  const bairroInput = document.getElementById("addressBairro");
  const cidadeInput = document.getElementById("addressCidade");
  const estadoInput = document.getElementById("addressEstado");

  if (!logradouroInput || !bairroInput || !cidadeInput || !estadoInput) {
    return false;
  }

  if (!normalizedCep) {
    return false;
  }

  if (normalizedCep.length !== 8) {
    if (!options.silent) {
      showToast("Digite um CEP com 8 numeros.", "error");
    }
    return false;
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${normalizedCep}/json/`);
    if (!response.ok) {
      throw new Error("Falha ao consultar CEP");
    }

    const data = await response.json();
    if (data.erro) {
      throw new Error("CEP nao encontrado");
    }

    if (options.overwrite !== false || !logradouroInput.value.trim()) {
      logradouroInput.value = data.logradouro || logradouroInput.value;
    }
    if (options.overwrite !== false || !bairroInput.value.trim()) {
      bairroInput.value = data.bairro || bairroInput.value;
    }
    if (options.overwrite !== false || !cidadeInput.value.trim()) {
      cidadeInput.value = data.localidade || cidadeInput.value;
    }
    if (options.overwrite !== false || !estadoInput.value.trim()) {
      estadoInput.value = (data.uf || estadoInput.value).toUpperCase();
    }

    cidadeInput.dataset.lastCep = normalizedCep;
    return true;
  } catch (error) {
    console.error("Erro ao consultar CEP do endereco:", error);
    if (!options.silent) {
      showToast("Nao foi possivel preencher o endereco pelo CEP.", "error");
    }
    return false;
  }
}

async function saveAddress(event) {
  event.preventDefault();

  const user = getStoredUser();
  if (!user) {
    redirectToLogin();
    return;
  }

  const addressId = document.getElementById("addressId")?.value;
  const payload = {
    tipo: document.getElementById("addressTipo")?.value?.trim() || "",
    logradouro: document.getElementById("addressLogradouro")?.value?.trim() || "",
    numero: document.getElementById("addressNumero")?.value?.trim() || "",
    complemento: document.getElementById("addressComplemento")?.value?.trim() || "",
    bairro: document.getElementById("addressBairro")?.value?.trim() || "",
    cidade: document.getElementById("addressCidade")?.value?.trim() || "",
    estado: document.getElementById("addressEstado")?.value?.trim().toUpperCase() || "",
    padrao: document.getElementById("addressPadrao")?.checked || false
  };

  if (!payload.tipo || !payload.logradouro || !payload.numero || !payload.cidade || !payload.estado) {
    showToast("Preencha os campos obrigatorios do endereco", "error");
    return;
  }

  try {
    const response = await fetch(
      addressId ? `${getAddressApiBaseUrl(user.id)}/${addressId}` : getAddressApiBaseUrl(user.id),
      {
        method: addressId ? "PUT" : "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao salvar endereco");
    }

    closeAddressModal();
    await loadAddresses();
    showToast("Endereco salvo com sucesso!", "success");
  } catch (error) {
    console.error("Erro ao salvar endereco:", error);
    showToast("Erro ao salvar endereco", "error");
  }
}

async function saveUserProfile(event) {
  if (event) {
    event.preventDefault();
  }

  const user = getStoredUser();
  const token = getStoredToken();

  if (!user || !token) {
    showToast("Sessao expirada. Faca login novamente.", "error");
    redirectToLogin();
    return;
  }

  const nameInput = document.getElementById("clientConfigName") || document.getElementById("professionalConfigName");
  const emailInput = document.querySelector("input[type='email']");
  const phoneInput = document.querySelector("input[type='text'][placeholder*='XXXX']");
  const descInput = document.querySelector("textarea");
  const cpfInput = document.getElementById("professionalCPF");
  const birthDateInput = document.getElementById("professionalBirthDate");
  const cepInput = document.getElementById("professionalCEP");
  const radiusInput = document.getElementById("professionalRadius");
  const pixTypeSelect = document.getElementById("professionalPixType");
  const pixKeyInput = document.getElementById("professionalPixKey");
  const cityInput = document.getElementById("professionalCity");
  const normalizedCep = normalizeCep(cepInput?.value || user.cep || "");

  if (!validateBirthDateBeforeSave()) {
    return;
  }

  if (normalizedCep.length === 8) {
    await syncLocationWithCep(normalizedCep, { silent: true, overwrite: true });
  }

  let cidade = user.cidade || "";
  let estado = user.estado || "";
  if (cityInput && cityInput.value) {
    ({ cidade, estado } = parseCityStateInput(cityInput.value, user));
  }

  const updateData = {
    nome: nameInput?.value || user.nome,
    email: emailInput?.value || user.email,
    tipo: user.tipo,
    cpf: cpfInput?.value || user.cpf || "",
    telefone: phoneInput?.value || user.telefone || "",
    descricao: descInput?.value || user.descricao || "",
    dataNascimento: birthDateInput?.value || user.dataNascimento || "",
    cep: cepInput?.value || user.cep || "",
    cidade,
    estado,
    raioAtendimento: radiusInput?.value ? parseInt(radiusInput.value, 10) : (user.raioAtendimento || 0),
    tipoChavePix: pixTypeSelect?.value || user.tipoChavePix || "cpf",
    chavePix: pixKeyInput?.value || user.chavePix || ""
  };

  await persistProfile(updateData, "Perfil atualizado com sucesso!");
}

async function savePessoalData(event) {
  if (event) {
    event.preventDefault();
  }

  const user = getStoredUser();
  if (!user) {
    redirectToLogin();
    return;
  }

  if (!validateBirthDateBeforeSave()) {
    return;
  }

  const updateData = {
    nome: document.getElementById("professionalConfigName")?.value || user.nome,
    email: document.getElementById("professionalEmail")?.value || user.email,
    tipo: user.tipo,
    cpf: document.getElementById("professionalCPF")?.value || user.cpf || "",
    telefone: user.telefone || "",
    descricao: user.descricao || "",
    dataNascimento: document.getElementById("professionalBirthDate")?.value || user.dataNascimento || "",
    cep: user.cep || "",
    cidade: user.cidade || "",
    estado: user.estado || "",
    raioAtendimento: user.raioAtendimento || 0,
    tipoChavePix: user.tipoChavePix || "cpf",
    chavePix: user.chavePix || ""
  };

  await persistProfile(updateData, "Dados pessoais atualizados!");
}

async function saveLocationData(event) {
  if (event) {
    event.preventDefault();
  }

  const user = getStoredUser();
  if (!user) {
    redirectToLogin();
    return;
  }

  const cityInput = document.getElementById("professionalCity");
  const cepInput = document.getElementById("professionalCEP");
  const normalizedCep = normalizeCep(cepInput?.value || user.cep || "");

  if (normalizedCep.length === 8) {
    await syncLocationWithCep(normalizedCep, { silent: true, overwrite: true });
  }

  let cidade = user.cidade || "";
  let estado = user.estado || "";
  if (cityInput && cityInput.value) {
    ({ cidade, estado } = parseCityStateInput(cityInput.value, user));
  }

  const updateData = {
    nome: user.nome,
    email: user.email,
    tipo: user.tipo,
    cpf: user.cpf || "",
    telefone: user.telefone || "",
    descricao: user.descricao || "",
    dataNascimento: user.dataNascimento || "",
    cep: document.getElementById("professionalCEP")?.value || "",
    cidade,
    estado,
    raioAtendimento: parseInt(document.getElementById("professionalRadius")?.value || "0", 10),
    tipoChavePix: user.tipoChavePix || "cpf",
    chavePix: user.chavePix || ""
  };

  await persistProfile(updateData, "Area de atendimento atualizada!");
}

function formatCityState(cidade, estado) {
  return [cidade, estado].filter(Boolean).join(" - ");
}

function normalizeCep(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 8);
}

function formatCep(value) {
  const digits = normalizeCep(value);
  if (digits.length <= 5) {
    return digits;
  }

  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

async function syncLocationWithCep(cepValue, options = {}) {
  const cityInput = document.getElementById("professionalCity");
  if (!cityInput) {
    return false;
  }

  const normalizedCep = normalizeCep(cepValue);
  if (!normalizedCep) {
    return false;
  }

  if (normalizedCep.length !== 8) {
    if (!options.silent) {
      showToast("Digite um CEP com 8 numeros.", "error");
    }
    return false;
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${normalizedCep}/json/`);
    if (!response.ok) {
      throw new Error("Falha ao consultar CEP");
    }

    const data = await response.json();
    if (data.erro) {
      throw new Error("CEP nao encontrado");
    }

    const formattedLocation = formatCityState(data.localidade || "", data.uf || "");
    if (formattedLocation && (options.overwrite !== false || !cityInput.value.trim())) {
      cityInput.value = formattedLocation;
    }

    cityInput.dataset.lastCep = normalizedCep;
    return true;
  } catch (error) {
    console.error("Erro ao consultar CEP:", error);
    if (!options.silent) {
      showToast("Nao foi possivel preencher cidade/estado pelo CEP.", "error");
    }
    return false;
  }
}

function parseCityStateInput(value, fallbackUser = {}) {
  const normalizedValue = String(value || "").trim();
  if (!normalizedValue) {
    return {
      cidade: fallbackUser.cidade || "",
      estado: fallbackUser.estado || ""
    };
  }

  const separatorMatch = normalizedValue.match(/^(.*?)\s*[-,/]\s*([A-Za-z]{2})$/);
  if (separatorMatch) {
    return {
      cidade: separatorMatch[1].trim(),
      estado: separatorMatch[2].trim().toUpperCase()
    };
  }

  return {
    cidade: normalizedValue,
    estado: (fallbackUser.estado || "").trim().toUpperCase()
  };
}

async function savePaymentPreferences(event) {
  if (event) {
    event.preventDefault();
  }

  const user = getStoredUser();
  if (!user) {
    redirectToLogin();
    return;
  }

  const updateData = {
    nome: user.nome,
    email: user.email,
    tipo: user.tipo,
    cpf: user.cpf || "",
    telefone: user.telefone || "",
    descricao: user.descricao || "",
    dataNascimento: user.dataNascimento || "",
    cep: user.cep || "",
    cidade: user.cidade || "",
    estado: user.estado || "",
    raioAtendimento: user.raioAtendimento || 0,
    tipoChavePix: document.getElementById("professionalPixType")?.value || "cpf",
    chavePix: document.getElementById("professionalPixKey")?.value || ""
  };

  await persistProfile(updateData, "Dados financeiros atualizados!");
}

async function persistProfile(updateData, successMessage) {
  const user = getStoredUser();
  const token = getStoredToken();

  if (!user || !token) {
    showToast("Sessao expirada", "error");
    redirectToLogin();
    return;
  }

  if (!updateData.nome || !updateData.email) {
    showToast("Nome e email sao obrigatorios", "error");
    return;
  }

  try {
    const response = await fetch(`${PROFILE_API_BASE_URL}/${user.id}`, {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      throw new Error("Erro ao salvar perfil");
    }

    const updatedProfile = await response.json();
    localStorage.setItem(getTaskgoStorageKey("user"), JSON.stringify(updatedProfile));
    fillProfileForm(updatedProfile);
    updateProfileHeader(updatedProfile);
    showToast(successMessage, "success");
  } catch (error) {
    console.error("Erro ao salvar perfil:", error);
    showToast(error.message || "Erro ao salvar perfil", "error");
  }
}

function initProfileFormListeners() {
  const radiusInput = document.getElementById("professionalRadius");
  const cepInput = document.getElementById("professionalCEP");
  if (radiusInput) {
    radiusInput.addEventListener("input", function () {
      const radiusDisplay = document.getElementById("radiusDisplay");
      if (radiusDisplay) {
        radiusDisplay.textContent = `${this.value} km`;
      }
    });
  }

  if (cepInput) {
    cepInput.addEventListener("input", () => {
      cepInput.value = formatCep(cepInput.value);

      if (normalizeCep(cepInput.value).length === 8) {
        syncLocationWithCep(cepInput.value, { silent: true });
      }
    });

    cepInput.addEventListener("blur", () => {
      syncLocationWithCep(cepInput.value);
    });
  }

  enhanceAddressButtons();
  initBirthDateMask();
}

function enhanceAddressButtons() {
  document.querySelectorAll(".btn-edit-address").forEach((button) => {
    button.removeAttribute("style");
    button.setAttribute("type", "button");
    button.classList.add("btn-address-cta");
    button.innerHTML = `
      <span class="btn-address-cta-copy">
        <i class="fas fa-pen-to-square"></i>
        <span class="btn-address-label">
          <strong>Editar endereco</strong>
          <span>Atualize os dados deste local</span>
        </span>
      </span>
      <i class="fas fa-chevron-right btn-address-arrow"></i>
    `;
  });
}

function initBirthDateMask() {
  const displayInput = document.getElementById("professionalBirthDateDisplay");
  const hiddenInput = document.getElementById("professionalBirthDate");
  const feedback = document.getElementById("professionalBirthDateFeedback");

  if (!displayInput || !hiddenInput) {
    return;
  }

  const updateFeedback = () => {
    if (!feedback) {
      return;
    }

    feedback.classList.remove("is-valid", "is-invalid");

    if (!displayInput.value) {
      feedback.textContent = "Digite a data no formato DD/MM/AAAA.";
      return;
    }

    if (hiddenInput.value) {
      feedback.textContent = "Data pronta para salvar.";
      feedback.classList.add("is-valid");
      return;
    }

    feedback.textContent = "Complete a data com dia, mes e ano validos.";
    feedback.classList.add("is-invalid");
  };

  displayInput.addEventListener("input", () => {
    displayInput.value = applyDateMask(displayInput.value);
    hiddenInput.value = parseDisplayDateToIso(displayInput.value);
    updateFeedback();
  });

  displayInput.addEventListener("focus", updateFeedback);
  displayInput.addEventListener("blur", updateFeedback);
  updateFeedback();
}

function validateBirthDateBeforeSave() {
  const displayInput = document.getElementById("professionalBirthDateDisplay");
  const hiddenInput = document.getElementById("professionalBirthDate");

  if (!displayInput || !hiddenInput) {
    return true;
  }

  if (displayInput.value && !hiddenInput.value) {
    showToast("Revise a data de nascimento no formato DD/MM/AAAA.", "error");
    displayInput.focus();
    return false;
  }

  return true;
}

function syncBirthDateFields(isoDate) {
  applyValueIfPresent("professionalBirthDate", isoDate || "");
  applyValueIfPresent("professionalBirthDateDisplay", formatIsoDateToDisplay(isoDate || ""));

  const feedback = document.getElementById("professionalBirthDateFeedback");
  if (feedback) {
    feedback.classList.remove("is-valid", "is-invalid");
    feedback.textContent = isoDate ? "Data carregada e pronta para editar." : "Digite a data no formato DD/MM/AAAA.";
    if (isoDate) {
      feedback.classList.add("is-valid");
    }
  }
}

function applyDateMask(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 8);
  const parts = [];

  if (digits.slice(0, 2)) {
    parts.push(digits.slice(0, 2));
  }

  if (digits.slice(2, 4)) {
    parts.push(digits.slice(2, 4));
  }

  if (digits.slice(4, 8)) {
    parts.push(digits.slice(4, 8));
  }

  return parts.join("/");
}

function formatIsoDateToDisplay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) {
    return "";
  }

  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function parseDisplayDateToIso(value) {
  const match = String(value || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) {
    return "";
  }

  const [, day, month, year] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

  if (
    Number.isNaN(date.getTime())
    || date.getUTCFullYear() !== Number(year)
    || date.getUTCMonth() + 1 !== Number(month)
    || date.getUTCDate() !== Number(day)
  ) {
    return "";
  }

  return `${year}-${month}-${day}`;
}

function applyValueIfPresent(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.value = value;
  }
}

function applyTextIfPresent(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

document.addEventListener("DOMContentLoaded", function() {
  loadUserProfile();
  initProfileFormListeners();
});
