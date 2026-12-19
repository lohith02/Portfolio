/* ================= CLIENT INQUIRY ================= */

const OWNER_EMAIL = 'bilimaggalohith2005@gmail.com';
const WHATSAPP_NUMBER = '916360248510';

const inquiryForm = document.querySelector('#inquiry-form');
const formStatus = document.querySelector('#form-status');
const whatsappBtn = document.querySelector('#whatsapp-inquiry-btn');

if (whatsappBtn && inquiryForm) {
  whatsappBtn.addEventListener('click', (event) => {
    const data = new FormData(inquiryForm);
    const name = (data.get('name') || '').toString().trim();
    const service = (data.get('service') || '').toString().trim();
    const location = (data.get('location') || '').toString().trim();
    const details = (data.get('details') || '').toString().trim();

    const lines = ['Hi Lohith, I would like to book a shoot.'];
    if (name) lines.push(`Name: ${name}`);
    if (service) lines.push(`Service: ${service}`);
    if (location) lines.push(`City / Venue: ${location}`);
    if (details) lines.push(`Project Brief: ${details}`);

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

    // Send via the portfolio backend API (rate-limited, validated, sends formatted HTML email via SMTP)
    try {
      const apiRes = await fetch(`${apiUrl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, service, location, details })
      });
      if (apiRes.ok) {
        sent = true;
      }
    } catch (_) {
      // Backend unreachable; fall through to mailto fallback
    }

    if (sent) {
      inquiryForm.reset();
      if (formStatus) {
        formStatus.textContent = 'Thank you! Your inquiry has been sent. I will get back to you soon.';
        formStatus.style.setProperty('color', '#ffffff', 'important');
        formStatus.style.fontWeight = '500';
      }
    } else if (formStatus) {
      const mailtoSubject = encodeURIComponent(`Shoot Inquiry: ${service || 'Photography'} — ${name}`);
      const mailtoBody = encodeURIComponent(
        `Full Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\nService Needed: ${service}\nCity / Venue: ${location || 'Not specified'}\n\nProject Brief:\n${details}`
      );
      formStatus.innerHTML = `Could not reach mail service. <a href="mailto:${OWNER_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}" style="color:#d7a665;text-decoration:underline;">Send directly via email</a>.`;
      formStatus.style.color = '#f87171';
    }

    if (submitButton) submitButton.disabled = false;
  });
}
