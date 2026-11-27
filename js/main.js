const THEME_STORAGE_KEY = "pedra-nobre-theme";
const root = document.documentElement;

const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
const siteHeader = document.querySelector(".site-header");
const lightbox = document.querySelector("[data-lightbox-dialog]");
const quoteForm = document.querySelector("[data-quote-form]");
const themeColor = document.querySelector('meta[name="theme-color"]');

const themeIcons = {
  light:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>',
  dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.1A8.4 8.4 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z"/></svg>',
};

function renderThemeControl() {
  if (!themeToggle) return;

  const isDark = root.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Ativar tema claro" : "Ativar tema escuro",
  );
  themeToggle.innerHTML = `${themeIcons[isDark ? "dark" : "light"]}<span class="theme-toggle__label">Tema ${isDark ? "claro" : "escuro"}</span>`;
  if (themeColor) themeColor.content = isDark ? "#111111" : "#f8f7f4";
}

function setTheme(theme) {
  root.dataset.theme = theme;
  renderThemeControl();

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // O tema segue funcional quando o armazenamento não está disponível.
  }
}

renderThemeControl();

themeToggle?.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

function setMenuOpen(isOpen, restoreFocus = false) {
  if (!menuToggle || !primaryNav) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
  primaryNav.classList.toggle("is-open", isOpen);
  siteHeader?.classList.toggle("is-menu-open", isOpen);

  if (restoreFocus) menuToggle.focus();
}

function updateHeaderOnScroll() {
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
updateHeaderOnScroll();

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

primaryNav?.addEventListener("click", (event) => {
  const link = event.target.closest("a[href^='#']");
  if (!link || !window.matchMedia("(max-width: 800px)").matches) return;

  const target = document.querySelector(link.getAttribute("href"));
  setMenuOpen(false);

  if (target) {
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), {
      once: true,
    });
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (lightbox?.open) {
    event.preventDefault();
    closeLightbox();
    return;
  }

  if (menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false, true);
  }
});

window.addEventListener(
  "resize",
  () => {
    if (!window.matchMedia("(max-width: 800px)").matches) setMenuOpen(false);
  },
  { passive: true },
);

const filters = [...document.querySelectorAll("[data-filter]")];
const materialCards = [
  ...document.querySelectorAll(".material-card[data-category]"),
];
const filterStatus = document.querySelector("[data-filter-status]");

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    let visibleCount = 0;

    filters.forEach((button) => {
      const isActive = button === filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    materialCards.forEach((card) => {
      const isVisible =
        category === "todos" || card.dataset.category === category;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (filterStatus) {
      filterStatus.textContent = `${visibleCount} ${visibleCount === 1 ? "material exibido" : "materiais exibidos"}.`;
    }
  });
});

let lastLightboxTrigger = null;

function closeLightbox() {
  if (lightbox?.open) lightbox.close();
}

lightbox?.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeLightbox();
});

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-lightbox]");
  if (!trigger || !lightbox) return;

  const image = trigger.querySelector("img");
  const lightboxImage = lightbox.querySelector("[data-lightbox-image]");
  const title = lightbox.querySelector("[data-lightbox-title]");
  const description = lightbox.querySelector("[data-lightbox-description]");

  if (!image || !lightboxImage || !title || !description) return;

  lastLightboxTrigger = trigger;
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  title.textContent = trigger.dataset.title || image.alt;
  description.textContent = trigger.dataset.description || "";
  lightbox.showModal();
  lightbox.querySelector("[data-lightbox-close]")?.focus();
});

lightbox
  ?.querySelector("[data-lightbox-close]")
  ?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

lightbox?.addEventListener("close", () => {
  lastLightboxTrigger?.focus();
  lastLightboxTrigger = null;
});

function clearFieldError(field) {
  const error = document.getElementById(`${field.id}-error`);
  field.removeAttribute("aria-invalid");
  if (error) error.textContent = "";
}

function setFieldError(field, message) {
  const error = document.getElementById(`${field.id}-error`);
  field.setAttribute("aria-invalid", "true");
  if (error) error.textContent = message;
}

quoteForm?.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("input", () => clearFieldError(field));
  field.addEventListener("change", () => clearFieldError(field));
});

quoteForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = quoteForm.elements.namedItem("name");
  const phone = quoteForm.elements.namedItem("phone");
  const projectType = quoteForm.elements.namedItem("projectType");
  const stone = quoteForm.elements.namedItem("stone");
  const message = quoteForm.elements.namedItem("message");
  const summary = quoteForm.querySelector("[data-form-summary]");
  const errors = [];

  [name, phone, projectType].forEach((field) => clearFieldError(field));

  if (!name.value.trim()) {
    setFieldError(name, "Informe seu nome para continuar.");
    errors.push("Preencha seu nome.");
  }

  const phoneDigits = phone.value.replace(/\D/g, "");
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    setFieldError(phone, "Informe um telefone com DDD.");
    errors.push("Confira o número de WhatsApp com DDD.");
  }

  if (!projectType.value) {
    setFieldError(projectType, "Selecione o tipo de projeto.");
    errors.push("Selecione o tipo de projeto.");
  }

  if (errors.length) {
    if (summary) {
      summary.textContent = `Revise os campos: ${errors.join(" ")}`;
      summary.hidden = false;
      summary.focus();
    }
    return;
  }

  if (summary) {
    summary.textContent =
      "Dados conferidos. O WhatsApp será aberto com a mensagem pronta para envio.";
    summary.hidden = false;
    summary.focus();
  }

  const destination = quoteForm.dataset.whatsapp.replace(/\D/g, "");
  const lines = [
    "Olá! Gostaria de solicitar um orçamento para um projeto sob medida.",
    `Nome: ${name.value.trim()}`,
    `WhatsApp: ${phoneDigits}`,
    `Tipo de projeto: ${projectType.value}`,
    `Pedra de interesse: ${stone.value || "Ainda não definida"}`,
    `Observações: ${message.value.trim() || "Nenhuma"}`,
  ];
  const whatsappUrl = `https://wa.me/${destination}?text=${encodeURIComponent(lines.join("\n"))}`;

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
  const destination = quoteForm?.dataset.whatsapp;
  if (destination)
    link.href = `https://wa.me/${destination.replace(/\D/g, "")}`;
});

const currentYear = document.querySelector("[data-current-year]");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const revealTargets = document.querySelectorAll(
  ".hero__content, .hero__visual, .section-heading, .material-card, .project-card, .process-list li, .about__image, .metric, .testimonial, .faq-item, .quote__intro, .quote-form",
);

if (!reduceMotion && "IntersectionObserver" in window) {
  root.classList.add("has-reveal");
  revealTargets.forEach((target) => target.classList.add("reveal"));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -56px 0px" },
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
}
