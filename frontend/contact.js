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
  'Portrait photography': 'Share number of looks/outfits, indoor or outdoor location, preferred date, and reference style...',
  'Traditional & ethnic shoots': 'Share outfit/theme details, occasion, preferred date, location, and any styling requirements...',
  'Events & functions': 'Share event type, date & duration, venue, expected guest count, and key moments to cover...',
  'Pre-wedding & couple shoots': 'Share preferred locations, outfit changes, shoot date, vibe/concept, and any reference ideas...',
  'Reels & short videos': 'Share video concept, number of reels, shoot duration, music/style vibe, and delivery deadline...',
  'Photo editing & retouching': 'Share number of photos, type of editing needed (color grading, retouching, etc.), and deadline...'
};

if (serviceSelect && requirementsInput) {
  const defaultPlaceholder = requirementsInput.placeholder;
  serviceSelect.addEventListener('change', () => {
    requirementsInput.placeholder = SERVICE_PLACEHOLDERS[serviceSelect.value] || defaultPlaceholder;
  });
}

if (whatsappBtn && inquiryForm) {
  whatsappBtn.addEventListener('click', (event) => {
    const data = new FormData(inquiryForm);
    const name = (data.get('name') || '').toString().trim();
    const service = (data.get('service') || '').toString().trim();
    const date = (data.get('date') || '').toString().trim();
    const location = (data.get('location') || '').toString().trim();
    const details = (data.get('details') || '').toString().trim();

    const lines = [CONTACT.whatsappPrefill || 'Hi Lohith, I would like to enquire about a shoot.'];
    if (name) lines.push(`Name: ${name}`);
    if (service) lines.push(`Service: ${service}`);
    if (date) lines.push(`Preferred Date: ${date}`);
    if (location) lines.push(`City / Venue: ${location}`);
    if (details) lines.push(`Requirements: ${details}`);

    whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  });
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
    const details = (data.get('details') || '').toString().trim();

    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const apiUrl = isLocal && window.location.port !== '4173'
      ? 'http://localhost:4173'
      : (window.PORTFOLIO_API_URL || window.location.origin);

    const submitButton = inquiryForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    if (formStatus) {
      formStatus.textContent = 'Sending your inquiry...';
      formStatus.style.color = '#d7a665';
      formStatus.style.fontWeight = '500';
    }

    let sent = false;
    let emailWarning = false;

    // Send via the portfolio backend API (rate-limited, validated, sends formatted HTML email via SMTP)
    try {
      const apiRes = await fetch(`${apiUrl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, service, date, location, details })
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
          formStatus.textContent = 'Thank you! Your inquiry has been sent. I will get back to you soon.';
          formStatus.style.setProperty('color', '#ffffff', 'important');
        }
        formStatus.style.fontWeight = '500';
      }
    } else if (formStatus) {
      const mailtoSubject = encodeURIComponent(`Shoot Inquiry: ${service || 'Photography'} — ${name}`);
      const mailtoBody = encodeURIComponent(
        `Full Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\nService Needed: ${service}\nPreferred Date: ${date || 'Not specified'}\nCity / Venue: ${location || 'Not specified'}\n\nProject Brief:\n${details}`
      );
      formStatus.innerHTML = `Could not reach mail service. <a href="mailto:${OWNER_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}" style="color:#d7a665;text-decoration:underline;">Send directly via email</a>.`;
      formStatus.style.color = '#f87171';
    }

    if (submitButton) submitButton.disabled = false;
  });
}
