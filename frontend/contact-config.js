/* ================= LOCKED CONTACT CONSTANTS (SINGLE SOURCE OF TRUTH) ================= */
(function () {
  "use strict";

  const EMAIL = "bilimaggalohith2005@gmail.com";
  const WHATSAPP_NUMBER = "916360248510";
  const WHATSAPP_DISPLAY = "+91 6360248510";
  const WHATSAPP_PREFILL = "Hi Lohith, I would like to enquire about a shoot.";
  const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
  const WHATSAPP_CHAT_URL = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(WHATSAPP_PREFILL)}`;
  const INSTAGRAM_HANDLE = "@_clkzzz___";
  const INSTAGRAM_URL = "https://www.instagram.com/_clkzzz___/";
  const LOCATION = "Based in India. Available for travel.";

  const CONTACT = Object.freeze({
    email: EMAIL,
    mailtoUrl: `mailto:${EMAIL}`,
    whatsappNumber: WHATSAPP_NUMBER,
    whatsappDisplay: WHATSAPP_DISPLAY,
    whatsappPrefill: WHATSAPP_PREFILL,
    whatsappUrl: WHATSAPP_BASE_URL,
    whatsappChatUrl: WHATSAPP_CHAT_URL,
    instagramHandle: INSTAGRAM_HANDLE,
    instagramUrl: INSTAGRAM_URL,
    location: LOCATION
  });

  window.CLKZZZ_CONTACT = CONTACT;

  function applyContactConstants() {
    document.querySelectorAll('[data-contact-link="email"]').forEach((el) => {
      el.setAttribute("href", CONTACT.mailtoUrl);
    });
    document.querySelectorAll('[data-contact-link="whatsapp"]').forEach((el) => {
      el.setAttribute("href", CONTACT.whatsappChatUrl);
    });
    document.querySelectorAll('[data-contact-link="instagram"]').forEach((el) => {
      el.setAttribute("href", CONTACT.instagramUrl);
    });
    document.querySelectorAll('[data-contact-text="location"]').forEach((el) => {
      el.textContent = CONTACT.location;
    });
    document.querySelectorAll('[data-contact-text="email"]').forEach((el) => {
      el.textContent = CONTACT.email;
    });
    document.querySelectorAll('[data-contact-text="whatsapp"]').forEach((el) => {
      el.textContent = CONTACT.whatsappDisplay;
    });
    document.querySelectorAll('[data-contact-text="instagram"]').forEach((el) => {
      el.textContent = CONTACT.instagramHandle;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyContactConstants, { once: true });
  } else {
    applyContactConstants();
  }
})();
