const TASKGO_API_BASE_URL = "http://localhost:8080";

function formatCurrency(value) {
  const numericValue = Number(value || 0);
  return numericValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatDateTime(value) {
  if (!value) {
    return "Data nao informada";
  }

  return new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

function getOrderBadgeClass(status) {
  if (status === "CONFIRMADO") {
    return "success";
  }

  if (status === "CANCELADO") {
    return "danger";
  }

  return "warning";
}

function getOrderStatusLabel(status) {
  if (status === "CONFIRMADO") {
    return "CONFIRMADO";
  }

  if (status === "CANCELADO") {
    return "CANCELADO";
  }

  return "PENDENTE";
}

function getProfessionalImage(professional) {
  const fallbackImageIds = [11, 33, 5, 8, 14, 21];
  const professionalName = String(
    professional?.nomeProfissional || professional?.nome || ""
  ).trim();
  const professionalId = Number(professional?.profissionalId || professional?.id || 0);

  const imageByName = {
    "Carlos Eletrica": 33,
    "Mariana Limpeza": 5,
    "Joao Climatizacao": 11
  };

  if (professionalName && imageByName[professionalName]) {
    return `https://i.pravatar.cc/150?img=${imageByName[professionalName]}`;
  }

  const fallbackIndex = professionalId > 0
    ? professionalId % fallbackImageIds.length
    : professionalName.length % fallbackImageIds.length;

  return `https://i.pravatar.cc/150?img=${fallbackImageIds[fallbackIndex]}`;
}

function getUniqueProfessionalImage(professional, usedImages) {
  const fallbackImageIds = [11, 33, 5, 8, 14, 21];
  const preferredImage = getProfessionalImage(professional);

  if (!usedImages.has(preferredImage)) {
    usedImages.add(preferredImage);
    return preferredImage;
  }

  for (const imageId of fallbackImageIds) {
    const candidateImage = `https://i.pravatar.cc/150?img=${imageId}`;
    if (!usedImages.has(candidateImage)) {
      usedImages.add(candidateImage);
      return candidateImage;
    }
  }

  return preferredImage;
}

function renderFeaturedServices(services) {
  const container = document.getElementById("clientFeaturedServices");
  if (!container) {
    return;
  }

  if (!services.length) {
    container.innerHTML = `
      <div class="client-pro-card" style="grid-column: 1 / -1;">
        <div class="pro-name-verified">Nenhum servico disponivel no momento</div>
        <span class="client-pro-tag">Volte em instantes</span>
      </div>
    `;
    return;
  }

  const uniqueServices = Array.from(
    new Map(
      services.map((service) => [service.profissionalId || service.nomeProfissional, service])
    ).values()
  );
  const usedImages = new Set();

  container.innerHTML = uniqueServices.slice(0, 4).map((service, index) => {
    const professionalImage = getUniqueProfessionalImage(service, usedImages);

    return `
    <div class="client-pro-card">
      <span class="client-pro-badge ${index === 0 ? "badge-top-pro" : "badge-fast"}">${index === 0 ? "TOP PRO" : "DISPONIVEL"}</span>
      <img src="${professionalImage}" class="client-pro-avatar" alt="${service.nomeProfissional}">
      <div class="pro-name-verified">${service.nomeProfissional} <i class="fas fa-check-circle" title="Verificado"></i></div>
      <span class="client-pro-tag">${service.nome}</span>
      <div class="client-pro-stats-complex">
        <div class="stat-complex-item"><span>Servico</span><strong>${service.nome}</strong></div>
        <div class="stat-complex-item"><span>A partir de</span><strong>${formatCurrency(service.preco)}</strong></div>
        <div class="stat-complex-item"><span>Descricao</span><strong>${service.descricao.slice(0, 18)}${service.descricao.length > 18 ? "..." : ""}</strong></div>
        <div class="stat-complex-item"><span>Status</span><strong style="color: var(--success-green);">Ativo</strong></div>
      </div>
      <button class="btn-full-width" onclick="abrirCheckout('${service.nomeProfissional}', '${service.nome}', '${formatCurrency(service.preco)}', '${professionalImage}')"><i class="fas fa-handshake"></i> Contratar Agora</button>
    </div>
  `;
  }).join("");
}

function renderOrders(orders, servicesById) {
  const container = document.getElementById("clientOrdersGrid");
  if (!container) {
    return;
  }

  if (!orders.length) {
    container.innerHTML = `
      <div class="order-card-clean">
        <div>
          <span class="badge-clean warning">SEM PEDIDOS</span>
          <div class="order-title-clean">
            <h3>Voce ainda nao possui agendamentos</h3>
            <p><i class="far fa-calendar-alt"></i> Assim que contratar um servico, ele aparecera aqui.</p>
          </div>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map((order, index) => {
    const relatedService = servicesById.get(order.servicoId);
    const priceLabel = relatedService ? formatCurrency(relatedService.preco) : "Sob consulta";
    const professionalImage = getProfessionalImage({
      profissionalId: relatedService?.profissionalId,
      nomeProfissional: order.nomeProfissional
    });

    return `
      <div class="order-card-clean">
        <div>
          <span class="badge-clean ${getOrderBadgeClass(order.status)}">${getOrderStatusLabel(order.status)}</span>
          <div class="order-title-clean">
            <h3>${order.nomeServico}</h3>
            <p><i class="far fa-calendar-alt"></i> ${formatDateTime(order.dataHora)} &bull; <i class="fas fa-home"></i> Atendimento TaskGO</p>
          </div>
        </div>

        <div class="pro-block-clean">
          <div class="pro-info-clean">
            <img src="${professionalImage}" alt="${order.nomeProfissional}">
            <div>
              <h4>${order.nomeProfissional}</h4>
              <span>${order.nomeServico}</span>
            </div>
          </div>
          <div class="price-block-clean">
            <span>VALOR ESTIMADO</span>
            <strong>${priceLabel}</strong>
          </div>
        </div>

        <div class="actions-clean">
          <button class="btn-blue-clean" onclick="abrirModalAvaliacao('${order.nomeProfissional}', '${professionalImage}')"><i class="fas fa-star"></i> Avaliar Servico</button>
          <button class="btn-dark-clean" onclick="abrirRecibo('${order.nomeServico}', '${order.nomeProfissional}', '${priceLabel}', '${formatDateTime(order.dataHora)}')"><i class="fas fa-receipt"></i> Recibo</button>
        </div>
      </div>
    `;
  }).join("");
}

function updateWalletBalance() {
  const user = getStoredUser();
  const balanceElement = document.getElementById("clientWalletBalance");

  if (user && balanceElement && user.saldoCarteira !== null && user.saldoCarteira !== undefined) {
    balanceElement.textContent = formatCurrency(user.saldoCarteira);
  }
}

function formatServiceAddress(address, user) {
  if (address) {
    const primaryLine = [address.logradouro, address.numero]
      .filter(Boolean)
      .join(", ");
    const secondaryParts = [];

    if (address.complemento) {
      secondaryParts.push(address.complemento);
    }

    if (address.bairro) {
      secondaryParts.push(address.bairro);
    }

    const cityState = [address.cidade, address.estado].filter(Boolean).join(", ");
    if (cityState) {
      secondaryParts.push(cityState);
    }

    return [primaryLine, secondaryParts.join(" - ")]
      .filter(Boolean)
      .join(" • ");
  }

  const fallbackLocation = [user?.cidade, user?.estado].filter(Boolean).join(", ");
  return fallbackLocation || "Endereco nao cadastrado";
}

async function updateServiceLocation() {
  let locationElement = document.getElementById("simServiceLocation");
  const user = getStoredUser();
  const token = getStoredToken();

  if (!locationElement) {
    const serviceLocationGroup = Array.from(document.querySelectorAll(".st-input-group"))
      .find((group) => group.querySelector("label")?.textContent?.includes("Local de Atendimento"));
    const serviceLocationBox = serviceLocationGroup?.querySelector("div[style*='display: flex']");

    if (serviceLocationBox) {
      serviceLocationBox.innerHTML = `
        <i class="fas fa-map-marker-alt" style="margin-right: 10px; color: var(--success-green);"></i>
        <span id="simServiceLocation">Carregando endereco...</span>
      `;
      locationElement = document.getElementById("simServiceLocation");
    }
  }

  if (!locationElement) {
    return;
  }

  locationElement.textContent = formatServiceAddress(null, user);

  if (!user || !token) {
    return;
  }

  try {
    const response = await fetch(`${TASKGO_API_BASE_URL}/api/account/${user.id}/enderecos`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error("Nao foi possivel carregar os enderecos do cliente.");
    }

    const addresses = await response.json();
    const preferredAddress = Array.isArray(addresses)
      ? addresses.find((address) => address?.padrao) || addresses[0]
      : null;

    locationElement.textContent = formatServiceAddress(preferredAddress, user);
  } catch (error) {
    console.error(error);
  }
}

async function loadClientPanelData() {
  const user = getStoredUser();
  const token = getStoredToken();

  if (!user || !token || user.tipo !== "CLIENTE") {
    return;
  }

  updateWalletBalance();
  await updateServiceLocation();

  try {
    const [servicesResponse, ordersResponse] = await Promise.all([
      fetch(`${TASKGO_API_BASE_URL}/api/servicos`, {
        headers: getAuthHeaders()
      }),
      fetch(`${TASKGO_API_BASE_URL}/api/agendamentos/usuario/${user.id}`, {
        headers: getAuthHeaders()
      })
    ]);

    if (!servicesResponse.ok || !ordersResponse.ok) {
      throw new Error("Nao foi possivel carregar os dados do painel do cliente.");
    }

    const services = await servicesResponse.json();
    const orders = await ordersResponse.json();
    const servicesById = new Map(services.map((service) => [service.id, service]));

    renderFeaturedServices(services);
    renderOrders(orders, servicesById);
  } catch (error) {
    console.error(error);
  }
}

document.addEventListener("DOMContentLoaded", loadClientPanelData);
