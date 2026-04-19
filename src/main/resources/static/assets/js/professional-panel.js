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

function getStatusPillClass(status) {
  if (status === "CONFIRMADO") {
    return "pill-success";
  }

  if (status === "CANCELADO") {
    return "pill-danger";
  }

  return "pill-progress";
}

function getStatusLabel(status) {
  if (status === "CONFIRMADO") {
    return "Confirmado";
  }

  if (status === "CANCELADO") {
    return "Cancelado";
  }

  return "Pendente";
}

function getServiceIcon(index) {
  const icons = ["fa-bolt", "fa-faucet-drip", "fa-snowflake", "fa-hammer"];
  return icons[index % icons.length];
}

function renderStats(services, appointments) {
  const statsGrid = document.getElementById("professionalStatsGrid");
  if (!statsGrid) {
    return;
  }

  const confirmedAppointments = appointments.filter((appointment) => appointment.status === "CONFIRMADO");
  const estimatedRevenue = confirmedAppointments.reduce((sum, appointment) => {
    const relatedService = services.find((service) => service.id === appointment.servicoId);
    return sum + Number(relatedService?.preco || 0);
  }, 0);

  statsGrid.innerHTML = `
    <div class="stat-card glass-card"><div class="stat-icon icon-blue"><i class="fas fa-dollar-sign"></i></div><div class="stat-info"><p>Ganhos Estimados</p><h3>${formatCurrency(estimatedRevenue)}</h3></div></div>
    <div class="stat-card glass-card"><div class="stat-icon icon-green"><i class="fas fa-check-circle"></i></div><div class="stat-info"><p>Servicos Ativos</p><h3>${services.length}</h3></div></div>
    <div class="stat-card glass-card"><div class="stat-icon icon-yellow"><i class="fas fa-calendar-check"></i></div><div class="stat-info"><p>Agendamentos</p><h3>${appointments.length}</h3></div></div>
  `;
}

function renderRequests(appointments) {
  const container = document.getElementById("requests-container");
  const counter = document.getElementById("request-count");
  if (!container || !counter) {
    return;
  }

  const pendingAppointments = appointments.filter((appointment) => appointment.status === "PENDENTE");
  counter.textContent = String(pendingAppointments.length);

  if (!pendingAppointments.length) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: rgba(255,255,255,0.02); border-radius: 16px; border: 1px dashed var(--border-color);">
        <i class="fas fa-check-circle" style="font-size: 40px; color: var(--success-green); margin-bottom: 15px;"></i>
        <h3 style="font-size: 18px; margin-bottom: 5px; color: white;">Sem novas solicitacoes</h3>
        <p style="color: var(--text-gray);">Os proximos pedidos pendentes aparecerao aqui.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = pendingAppointments.map((appointment) => `
    <div class="request-card">
      <div class="req-header"><span class="req-status"><i class="fas fa-bolt"></i> NOVO</span><span class="req-time"><i class="far fa-clock"></i> ${formatDateTime(appointment.dataHora)}</span></div>
      <h3>${appointment.nomeServico}</h3>
      <div class="req-details"><p><i class="fas fa-user"></i> ${appointment.nomeCliente}</p><p><i class="fas fa-calendar-alt"></i> Para: ${formatDateTime(appointment.dataHora)}</p></div>
      <div class="ia-price-box"><i class="fas fa-robot"></i> Aguardando confirmacao do profissional</div>
      <div class="req-actions"><button class="btn-primary" onclick="aceitarServico(this)">Aceitar Pedido</button><button class="btn-outline" onclick="recusarServico(this)">Recusar</button></div>
    </div>
  `).join("");
}

function renderHistory(appointments, services) {
  const tableBody = document.getElementById("professionalHistoryBody");
  if (!tableBody) {
    return;
  }

  if (!appointments.length) {
    tableBody.innerHTML = `
      <tr><td colspan="5" style="text-align:center; color: var(--text-gray);">Sem historico de atendimentos ainda.</td></tr>
    `;
    return;
  }

  tableBody.innerHTML = appointments.map((appointment) => {
    const relatedService = services.find((service) => service.id === appointment.servicoId);
    const priceLabel = relatedService ? formatCurrency(relatedService.preco) : "Sob consulta";

    return `
      <tr>
        <td>${appointment.nomeServico}</td>
        <td>${appointment.nomeCliente}</td>
        <td>${formatDateTime(appointment.dataHora)}</td>
        <td><strong>${priceLabel}</strong></td>
        <td><span class="status-pill ${getStatusPillClass(appointment.status)}">${getStatusLabel(appointment.status)}</span></td>
      </tr>
    `;
  }).join("");
}

function renderPortfolioStats(services) {
  const container = document.getElementById("professionalPortfolioStats");
  if (!container) {
    return;
  }

  const averagePrice = services.length
    ? services.reduce((sum, service) => sum + Number(service.preco || 0), 0) / services.length
    : 0;

  container.innerHTML = `
    <div class="port-stat-box">
      <div class="port-stat-info">
        <h4>Especialidades Ativas</h4>
        <div>${services.length} <span style="background: rgba(46, 204, 113, 0.1); color: var(--success-green);">API</span></div>
      </div>
      <div class="port-stat-icon"><i class="fas fa-layer-group"></i></div>
    </div>
    <div class="port-stat-box">
      <div class="port-stat-info">
        <h4>Preco Medio</h4>
        <div>${formatCurrency(averagePrice)} <span style="background: rgba(29, 161, 242, 0.1); color: var(--primary-blue);">Base</span></div>
      </div>
      <div class="port-stat-icon"><i class="fas fa-wallet"></i></div>
    </div>
    <div class="port-stat-box">
      <div class="port-stat-info">
        <h4>Catalogo Carregado</h4>
        <div>${services.length ? "Completo" : "Vazio"} <span style="background: rgba(241, 196, 15, 0.1); color: var(--warning-yellow);">Tempo real</span></div>
      </div>
      <div class="port-stat-icon"><i class="fas fa-chart-line"></i></div>
    </div>
  `;
}

function renderServices(services) {
  const container = document.getElementById("professionalServicesGrid");
  if (!container) {
    return;
  }

  if (!services.length) {
    container.innerHTML = `
      <div class="portfolio-card manage-card">
        <div class="srv-card-top">
          <div class="srv-icon-bg srv-icon-blue"><i class="fas fa-briefcase"></i></div>
          <div class="srv-header-content">
            <h3 class="srv-title">Nenhum servico cadastrado</h3>
            <p class="srv-desc">Use o backend ou o Swagger para criar seu primeiro servico e ele aparecera aqui.</p>
          </div>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = services.map((service, index) => `
    <div class="portfolio-card manage-card">
      <div class="srv-card-top">
        <div class="srv-icon-bg srv-icon-blue"><i class="fas ${getServiceIcon(index)}"></i></div>
        <div class="srv-header-content">
          <div class="srv-header-topline">
            <div class="srv-badges">
              <span class="service-badge badge-manutencao">Servico Real</span>
              <span class="service-badge badge-hot"><i class="fas fa-database" style="margin-right:4px;"></i> API</span>
            </div>
            <label class="switch-sm"><input type="checkbox" checked onchange="toggleServico(this)"><span class="slider-sm"></span></label>
          </div>
          <h3 class="srv-title">${service.nome}</h3>
          <p class="srv-desc">${service.descricao}</p>
          <div class="portfolio-metrics"><div class="metric-item"><i class="fas fa-user"></i> ${service.nomeProfissional}</div><div class="metric-item"><i class="fas fa-money-bill-wave" style="color: var(--warning-yellow);"></i> ${formatCurrency(service.preco)}</div></div>
        </div>
      </div>
      <div class="srv-inputs-grid">
        <div class="srv-input-col">
          <label>Modelo de Cobranca</label>
          <select class="srv-select"><option value="visita" selected>Taxa de Visita</option><option value="hora">Valor por Hora</option><option value="orcamento">Sob Orcamento</option></select>
        </div>
        <div class="srv-input-col">
          <label>Valor Base</label>
          <div class="srv-input-wrapper price-input"><span>R$</span><input type="number" value="${Number(service.preco || 0)}" min="0" step="10"></div>
        </div>
      </div>
      <div class="srv-actions">
        <button class="btn-edit-service"><i class="fas fa-pen"></i> Detalhes</button>
        <button class="btn-trash" title="Excluir especialidade"><i class="fas fa-trash-alt"></i></button>
      </div>
    </div>
  `).join("");
}

function updateFinancialBalance(services, appointments) {
  const dashboardBalance = document.getElementById("saldo-dashboard");
  const modalBalance = document.getElementById("saldo-modal-texto");
  const confirmedAppointments = appointments.filter((appointment) => appointment.status === "CONFIRMADO");
  const total = confirmedAppointments.reduce((sum, appointment) => {
    const relatedService = services.find((service) => service.id === appointment.servicoId);
    return sum + Number(relatedService?.preco || 0);
  }, 0);
  const fallbackBalance = 1250;
  const displayedTotal = total > 0 ? total : fallbackBalance;
  const formattedTotal = formatCurrency(displayedTotal);

  if (dashboardBalance) {
    dashboardBalance.textContent = formattedTotal;
  }

  if (modalBalance) {
    modalBalance.textContent = formattedTotal;
  }
}

async function loadProfessionalPanelData() {
  const user = getStoredUser();
  const token = getStoredToken();

  if (!user || !token || user.tipo !== "PROFISSIONAL") {
    return;
  }

  try {
    const [servicesResponse, appointmentsResponse] = await Promise.all([
      fetch(`${TASKGO_API_BASE_URL}/api/servicos`, {
        headers: getAuthHeaders()
      }),
      fetch(`${TASKGO_API_BASE_URL}/api/agendamentos/usuario/${user.id}`, {
        headers: getAuthHeaders()
      })
    ]);

    if (!servicesResponse.ok || !appointmentsResponse.ok) {
      throw new Error("Nao foi possivel carregar os dados do painel profissional.");
    }

    const services = (await servicesResponse.json()).filter((service) => service.profissionalId === user.id);
    const appointments = await appointmentsResponse.json();

    renderStats(services, appointments);
    renderRequests(appointments);
    renderHistory(appointments, services);
    renderPortfolioStats(services);
    renderServices(services);
    updateFinancialBalance(services, appointments);
  } catch (error) {
    console.error(error);
  }
}

document.addEventListener("DOMContentLoaded", loadProfessionalPanelData);
