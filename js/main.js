const NUMERO_WHATSAPP = "573197900337";

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const form = document.querySelector("#quote-form");
const feedback = document.querySelector("#form-feedback");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
let activeGalleryIndex = 0;
let activeGalleryImages = [];
let activeGalleryTitle = "";

// Muestra un marcador accesible cuando aún no se ha proporcionado una imagen.
document.querySelectorAll(".image-slot > img").forEach((image) => {
  image.addEventListener("error", () => {
    image.closest(".image-slot").classList.add("is-missing");
  });
});

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menú");
  siteNav.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
  siteNav.classList.toggle("is-open", !isOpen);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
    if (lightbox.open) {
      lightbox.close();
    }
  }
});

function showGalleryImage(index) {
  activeGalleryIndex = (index + activeGalleryImages.length) % activeGalleryImages.length;
  const imagePath = activeGalleryImages[activeGalleryIndex];
  lightbox.classList.remove("is-missing");
  lightboxImage.src = imagePath;
  lightboxImage.alt = `${activeGalleryTitle}, imagen ${activeGalleryIndex + 1}`;
  lightboxCaption.textContent = `${activeGalleryTitle} · Imagen ${activeGalleryIndex + 1} de ${activeGalleryImages.length}`;
}

galleryItems.forEach((item) => {
  item.addEventListener("click", () => {
    activeGalleryTitle = item.dataset.galleryTitle;
    activeGalleryImages = item.dataset.galleryImages.split("|");
    showGalleryImage(0);
    lightbox.showModal();
  });
});

document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
document.querySelector(".lightbox-prev").addEventListener("click", () => {
  showGalleryImage(activeGalleryIndex - 1);
});
document.querySelector(".lightbox-next").addEventListener("click", () => {
  showGalleryImage(activeGalleryIndex + 1);
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

function clearFieldError(field) {
  field.removeAttribute("aria-invalid");
  document.querySelector(`#${field.id}-error`).textContent = "";
}

function validateField(field) {
  const error = document.querySelector(`#${field.id}-error`);
  let message = "";

  if (field.required && !field.value.trim()) {
    message = "Este campo es obligatorio.";
  } else if (field.type === "email" && field.validity.typeMismatch) {
    message = "Ingrese un correo electrónico válido.";
  }

  if (message) {
    field.setAttribute("aria-invalid", "true");
    error.textContent = message;
    return false;
  }

  clearFieldError(field);
  return true;
}

form.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("input", () => validateField(field));
  field.addEventListener("change", () => validateField(field));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  feedback.textContent = "";

  const fields = Array.from(form.querySelectorAll("input, select, textarea"));
  const isValid = fields.map(validateField).every(Boolean);
  if (!isValid) {
    fields.find((field) => field.getAttribute("aria-invalid") === "true").focus();
    return;
  }

  if (!/^\d{8,15}$/.test(NUMERO_WHATSAPP)) {
    feedback.textContent = "El número de WhatsApp está pendiente. Complete la constante NUMERO_WHATSAPP en js/main.js para habilitar el envío.";
    return;
  }

  const data = new FormData(form);
  const message = [
    "Solicitud de cotización para Ingeniería Colbogotá",
    `Nombre: ${data.get("nombre")}`,
    `Empresa: ${data.get("empresa")}`,
    `Teléfono: ${data.get("telefono")}`,
    `Correo: ${data.get("correo")}`,
    `Servicio requerido: ${data.get("servicio")}`,
    `Mensaje: ${data.get("mensaje")}`,
  ].join("\n");
  const whatsappUrl = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
  if (/^\d{8,15}$/.test(NUMERO_WHATSAPP)) {
    link.href = `https://wa.me/${NUMERO_WHATSAPP}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.setAttribute("aria-label", "WhatsApp pendiente de configuración; ir al formulario de contacto");
    link.title = "WhatsApp pendiente de configuración";
  }
});
