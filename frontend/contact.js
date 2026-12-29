/* ================= CLIENT INQUIRY ================= */

const CONTACT = window.CLKZZZ_CONTACT || Object.freeze({
  email: 'bilimaggalohith2005@gmail.com',
  whatsappNumber: '916360248510',
  whatsappPrefill: 'Hi Lohith, I would like to enquire about a shoot.',
  whatsappChatUrl: 'https://wa.me/916360248510?text=Hi%20Lohith%2C%20I%20would%20like%20to%20enquire%20about%20a%20shoot.'
});
const OWNER_EMAIL = CONTACT.email;
const WHATSAPP_NUMBER = CONTACT.whatsappNumber;

const inquiryForm = document.querySelector('#inquiry-form');
const formStatus = document.querySelector('#form-status');
const whatsappBtn = document.querySelector('#whatsapp-inquiry-btn');
const serviceSelect = document.querySelector('#input-service');
const requirementsInput = document.querySelector('#input-details');

const SERVICE_PLACEHOLDERS = {
  'Portrait Photography': 'Share number of looks/outfits, indoor or outdoor location, preferred date, and reference style...',
  'Traditional & Ethnic Shoots': 'Share outfit/theme details, occasion, preferred date, venue, and any styling requirements...',
  'Events & Functions': 'Share event type, date & duration, venue, expected guest count, and key moments to cover...',
  'Pre-wedding & Couple Shoots': 'Share preferred locations, outfit changes, shoot date, vibe/concept, and any reference ideas...',
  'Automotive Photography': 'Share vehicle model(s), shoot location, preferred time/lighting, and rolling/static shots wanted...',
  'Reels & Short Videos': 'Share video concept, number of reels, shoot duration, music/style vibe, and delivery deadline...',
  'Photo Editing & Retouching': 'Share number of photos, type of editing needed (color grading, retouching, etc.), and deadline...'
};

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

if (serviceSelect && requirementsInput) {
  const defaultPlaceholder = requirementsInput.placeholder;
  serviceSelect.addEventListener('change', () => {
    requirementsInput.placeholder = SERVICE_PLACEHOLDERS[serviceSelect.value] || defaultPlaceholder;
  });
}

if (whatsappBtn && inquiryForm) {
  whatsappBtn.addEventListener('click', () => {
    const data = new FormData(inquiryForm);
    const name = (data.get('name') || '').toString().trim();
    const service = (data.get('service') || '').toString().trim();
    const date = (data.get('date') || '').toString().trim();
    const location = (data.get('location') || '').toString().trim();
    const budget = (data.get('budget') || '').toString().trim();
    const details = (data.get('details') || '').toString().trim();

    const lines = [CONTACT.whatsappPrefill || 'Hi Lohith, I would like to enquire about a shoot.'];
    if (name) lines.push(`Name: ${name}`);
    if (service) lines.push(`Service: ${service}`);
    if (date) lines.push(`Preferred Date: ${date}`);
    if (location) lines.push(`City / Venue: ${location}`);
    if (budget) lines.push(`Budget Range: ${budget}`);
    if (details) lines.push(`Requirements: ${details}`);

    whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  });
}

function showFormError(message) {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.style.setProperty('color', '#fca5a5', 'important');
  formStatus.style.fontWeight = '500';
}

if (inquiryForm) {
  inquiryForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(inquiryForm);
    const name = (data.get('name') || '').toString().trim();
    const email = (data.get('email') || '').toString().trim();
    const phone = (data.get('phone') || '').toString().trim();
    const service = (data.get('service') || '').toString().trim();
    const date = (data.get('date') || '').toString().trim();
    const location = (data.get('location') || '').toString().trim();
    const budget = (data.get('budget') || '').toString().trim();
    const details = (data.get('details') || '').toString().trim();

    if (!name) return showFormError('Please enter your full name.');
    if (!isValidEmail(email)) return showFormError('Please enter a valid email address.');
    if (!isValidPhone(phone)) return showFormError('Please enter a valid phone / WhatsApp number (at least 10 digits).');
    if (!service) return showFormError('Please choose a service from the dropdown.');
    if (!details) return showFormError('Please share a brief note about your requirements.');

    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const apiUrl = isLocal && window.location.port !== '4173'
      ? 'http://localhost:4173'
      : (window.PORTFOLIO_API_URL || window.location.origin);

    const submitButton = inquiryForm.querySelector('button[type="submit"]');
    const submitLabel = submitButton?.querySelector('.submit-btn-label');
    if (submitButton) submitButton.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending...';
    if (formStatus) {
      formStatus.textContent = 'Sending your inquiry...';
      formStatus.style.setProperty('color', '#d7a665', 'important');
      formStatus.style.fontWeight = '500';
    }

    let sent = false;
    let emailWarning = false;

    try {
      const apiRes = await fetch(`${apiUrl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, service, date, location, budget, details })
      });
      if (apiRes.ok) {
        const result = await apiRes.json().catch(() => ({}));
        sent = true;
        if (result.emailSent === false) {
          emailWarning = true;
        }
      }
    } catch (_) {
      // Backend unreachable; fall through to mailto fallback
    }

    if (sent) {
      inquiryForm.reset();
      if (formStatus) {
        if (emailWarning) {
          formStatus.innerHTML = `Your inquiry was saved, though email delivery had an issue. For a quick reply, <a href="${CONTACT.whatsappChatUrl}" target="_blank" rel="noopener" style="color:#d7a665;text-decoration:underline;">message on WhatsApp</a>.`;
          formStatus.style.setProperty('color', '#d7a665', 'important');
        } else {
          formStatus.textContent = 'Inquiry received! Thank you — I will reply with availability and a quote within 24 hours.';
          formStatus.style.setProperty('color', '#86efac', 'important');
        }
        formStatus.style.fontWeight = '500';
      }
    } else if (formStatus) {
      const mailtoSubject = encodeURIComponent(`Shoot Inquiry: ${service || 'Photography'} — ${name}`);
      const mailtoBody = encodeURIComponent(
        `Full Name: ${name}\nEmail: ${email}\nPhone / WhatsApp: ${phone}\nService Needed: ${service}\nPreferred Date: ${date || 'Not specified'}\nCity / Venue: ${location || 'Not specified'}\nBudget Range: ${budget || 'Not specified'}\n\nRequirements:\n${details}`
      );
      formStatus.innerHTML = `Could not reach the mail service right now. <a href="mailto:${OWNER_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}" style="color:#d7a665;text-decoration:underline;">Send directly via email</a> or use WhatsApp Direct.`;
      formStatus.style.setProperty('color', '#fca5a5', 'important');
    }

    if (submitButton) submitButton.disabled = false;
    if (submitLabel) submitLabel.textContent = 'Send Inquiry';
  });
}
