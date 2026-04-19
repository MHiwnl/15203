const TASKGO_API_BASE_URL = "http://localhost:8080";

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function getProfessionalAvatar(service, index = 0) {
  const imageIds = [33, 5, 11, 8, 14, 21];
  const mappedIds = {
    "Carlos Eletrica": 33,
    "Mariana Limpeza": 5,
    "Joao Climatizacao": 11
  };
  const imageId = mappedIds[service?.nomeProfissional]
    || imageIds[index % imageIds.length];

  return `https://i.pravatar.cc/600?img=${imageId}`;
}

function getDistanceLabel(index, scale) {
  const compactDistances = ["1.2 km", "2.1 km", "3.4 km", "4.0 km"];
  const expandedDistances = ["2.8 km", "4.5 km", "6.2 km", "8.0 km"];
  const distances = scale === "grande" ? expandedDistances : compactDistances;
  return distances[index % distances.length];
}

function getRatingLabel(index) {
  const ratings = ["4.9 (128 avaliacoes)", "4.8 (85 avaliacoes)", "5.0 (210 avaliacoes)", "4.7 (64 avaliacoes)"];
  return ratings[index % ratings.length];
}

function getScalePriceLabel(price, scale) {
  const numericPrice = Number(price || 0);
  const minPrice = scale === "grande" ? numericPrice : Math.max(numericPrice * 0.85, 0);
  const maxPrice = scale === "grande" ? numericPrice * 1.7 : numericPrice * 1.25;
  return `${formatCurrency(minPrice)} - ${formatCurrency(maxPrice)}`;
}

function updateResultsHeader(filters, totalResults) {
  const subtitle = document.querySelector(".lista-profissionais .section-subtitle");
  if (!subtitle) {
    return;
  }

  if (!totalResults) {
    subtitle.textContent = `Nenhum profissional encontrado para "${filters.servico}" em ${filters.localizacao}.`;
    return;
  }

  subtitle.textContent = `${totalResults} profissional(is) encontrado(s) para ${filters.servico} em ${filters.localizacao}.`;
}

function renderResults(services, filters) {
  const resultsContainer = document.querySelector(".lista-profissionais__masonry");
  if (!resultsContainer) {
    return;
  }

  updateResultsHeader(filters, services.length);

  if (!services.length) {
    resultsContainer.innerHTML = `
      <article class="prof-card" style="grid-column: 1 / -1;">
        <div class="prof-card__body">
          <div class="prof-card__info">
            <h3 class="prof-card__name">Nenhum profissional encontrado</h3>
            <p class="prof-card__specialty">Tente outro termo de busca, CEP ou escala.</p>
          </div>
        </div>
      </article>
    `;
    return;
  }

  resultsContainer.innerHTML = services.map((service, index) => `
    <article class="prof-card">
      <div class="prof-card__image">
        <img
          src="${getProfessionalAvatar(service, index)}"
          alt="${escapeHtml(service.nomeProfissional)}"
        />
        <span class="prof-card__distance">${getDistanceLabel(index, filters.escala)}</span>
      </div>
      <div class="prof-card__body">
        <div class="prof-card__info">
          <h3 class="prof-card__name">${escapeHtml(service.nomeProfissional)}</h3>
          <p class="prof-card__specialty">${escapeHtml(service.nome)}</p>
        </div>
        <div class="prof-card__rating">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="none"
          >
            <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"></path>
          </svg>
          <span>${getRatingLabel(index)}</span>
        </div>
        <div class="prof-card__ia-price">
          <span class="prof-card__label">Preco Estimado IA:</span>
          <span class="prof-card__value">${getScalePriceLabel(service.preco, filters.escala)}</span>
        </div>
        <div class="prof-card__ia-price">
          <span class="prof-card__label">Atendimento:</span>
          <span class="prof-card__value">${escapeHtml(filters.localizacao)}</span>
        </div>
        <div class="prof-card__actions">
          <button class="btn btn-outline btn-sm" type="button">Ver Perfil</button>
          <button class="btn btn-primary btn-sm" type="button">Agendar</button>
        </div>
      </div>
    </article>
  `).join("");
}

function validateSearchForm(searchForm) {
  const requiredFields = searchForm.querySelectorAll("input[required], select[required]");
  let valid = true;

  requiredFields.forEach((field) => {
    const hasValue = field.value && field.value !== "true";
    const container = field.closest(".busca-rapida__field");

    if (!hasValue) {
      valid = false;
      if (container) {
        container.style.borderColor = "#e74c3c";
      }
      return;
    }

    if (container) {
      container.style.borderColor = "var(--color-border)";
    }
  });

  return valid;
}

function getFiltersFromForm(searchForm) {
  return {
    servico: searchForm.querySelector('input[name="servico"]')?.value?.trim() || "",
    localizacao: searchForm.querySelector('input[name="localizacao"]')?.value?.trim() || "",
    escala: searchForm.querySelector('select[name="escala"]')?.value || "pequena"
  };
}

function getFiltersFromUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  return {
    servico: urlParams.get("servico") || urlParams.get("service") || "",
    localizacao: urlParams.get("localizacao") || "",
    escala: urlParams.get("escala") || ""
  };
}

function updateUrlWithFilters(filters) {
  const url = new URL(window.location.href);
  url.searchParams.set("servico", filters.servico);
  url.searchParams.set("localizacao", filters.localizacao);
  url.searchParams.set("escala", filters.escala);
  window.history.replaceState({}, "", url);
}

async function fetchServices(filters) {
  const response = await fetch(`${TASKGO_API_BASE_URL}/api/servicos`);

  if (!response.ok) {
    throw new Error("Nao foi possivel carregar os profissionais.");
  }

  const services = await response.json();
  const serviceTerm = normalizeText(filters.servico);

  return services.filter((service) => {
    const serviceName = normalizeText(service.nome);
    const professionalName = normalizeText(service.nomeProfissional);
    const description = normalizeText(service.descricao);

    return !serviceTerm
      || serviceName.includes(serviceTerm)
      || professionalName.includes(serviceTerm)
      || description.includes(serviceTerm);
  });
}

async function runSearch(filters, submitButton) {
  const buttonLabel = submitButton?.querySelector("span");

  if (submitButton) {
    submitButton.disabled = true;
  }

  if (buttonLabel) {
    buttonLabel.textContent = "Buscando...";
  }

  try {
    const services = await fetchServices(filters);
    renderResults(services, filters);
    updateUrlWithFilters(filters);
  } catch (error) {
    console.error(error);
    renderResults([], filters);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }

    if (buttonLabel) {
      buttonLabel.textContent = filters.escala === "grande"
        ? "Ver Projetos de Grande Escala"
        : "Visualizar Profissionais";
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const mobileToggleBtn = document.getElementById("navigation-mobile-toggle");
  const mobileOverlay = document.getElementById("navigation-mobile-overlay");
  const mobileCloseBtn = document.getElementById("navigation-mobile-close");

  if (mobileToggleBtn && mobileOverlay && mobileCloseBtn) {
    mobileToggleBtn.addEventListener("click", () => {
      mobileOverlay.classList.add("show-overlay");
      document.body.style.overflow = "hidden";
    });

    mobileCloseBtn.addEventListener("click", () => {
      mobileOverlay.classList.remove("show-overlay");
      document.body.style.overflow = "";
    });

    mobileOverlay.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileOverlay.classList.remove("show-overlay");
        document.body.style.overflow = "";
      });
    });
  }

  const searchForm = document.querySelector(".busca-rapida__form");
  const scaleSelect = document.querySelector('select[name="escala"]');
  const submitButton = searchForm?.querySelector("button[type='submit']");
  const currentFilters = getFiltersFromUrl();

  const distanceSlider = document.getElementById("thq_textinput_U--D");
  if (distanceSlider) {
    const currentValDisplay = document.createElement("div");
    currentValDisplay.style.fontWeight = "bold";
    currentValDisplay.style.color = "var(--color-primary, #4CAF50)";
    currentValDisplay.style.marginBottom = "8px";
    currentValDisplay.innerText = `Raio atual: ${distanceSlider.value} km`;
    distanceSlider.parentNode.insertBefore(currentValDisplay, distanceSlider);

    distanceSlider.addEventListener("input", (event) => {
      currentValDisplay.innerText = `Raio atual: ${event.target.value} km`;
    });
  }

  if (scaleSelect) {
    scaleSelect.addEventListener("change", (event) => {
      const buttonLabel = submitButton?.querySelector("span");
      if (!submitButton || !buttonLabel) {
        return;
      }

      if (event.target.value === "grande") {
        submitButton.style.backgroundColor = "var(--color-accent)";
        buttonLabel.textContent = "Ver Projetos de Grande Escala";
      } else {
        submitButton.style.backgroundColor = "var(--color-primary)";
        buttonLabel.textContent = "Visualizar Profissionais";
      }
    });

    scaleSelect.dispatchEvent(new Event("change"));
  }

  if (searchForm) {
    searchForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!validateSearchForm(searchForm)) {
        return;
      }

      await runSearch(getFiltersFromForm(searchForm), submitButton);
    });
  }

  const pins = document.querySelectorAll(".mapa-interativo__pin");
  pins.forEach((pin) => {
    pin.addEventListener("click", () => {
      const profName = pin.querySelector("strong")?.innerText || "Profissional";
      alert(`Abrindo perfil de: ${profName}`);
    });
  });

  const observerOptions = {
    threshold: 0.01,
    rootMargin: "0px 0px -20px 0px"
  };

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        scrollObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll(
    ".lista-profissionais__header, .prof-card, .mapa-interativo__container, .filtros-avancados__container, .destaque-perfil__container, .testimonial-card, .bento-item, .cta-final__container"
  ).forEach((element, index) => {
    element.style.opacity = "0";
    element.style.transform = "translateY(40px)";

    if (element.classList.contains("prof-card")) {
      const delay = (index % 4) * 0.15;
      element.style.transition = `all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s`;
    } else {
      element.style.transition = "all 0.6s ease-out";
    }

    scrollObserver.observe(element);
  });
});
