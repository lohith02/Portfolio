/* ================= CLIENT INQUIRY ================= */

const inquiryForm = document.querySelector('#inquiry-form');
const formStatus = document.querySelector('#form-status');

if (inquiryForm) {
  inquiryForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(inquiryForm);
    const payload = Object.fromEntries(data.entries());
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const apiUrl = isLocal && window.location.port !== '4173'
      ? 'http://localhost:4173'
      : (window.PORTFOLIO_API_URL || window.location.origin);

    const submitButton = inquiryForm.querySelector('button[type="submit"]');

    if (submitButton) submitButton.disabled = true;
    if (formStatus) formStatus.textContent = 'Sending your inquiry...';

    try {
      const response = await fetch(`${apiUrl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const text = await response.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (e) {
        throw new Error(`Server returned error (${response.status}). Please try again later.`);
      }

      if (!response.ok) throw new Error(result.message || 'Unable to send inquiry');

      inquiryForm.reset();
      if (formStatus) {
        let successText = 'Thank you! Your inquiry has been sent successfully. I will get back to you soon.';
        if (isLocal) {
          successText += ' (Local test mode)';
        }
        formStatus.textContent = successText;
        formStatus.style.color = '#111111';
        formStatus.style.fontWeight = '500';
      }
    } catch (error) {
      const message = error instanceof TypeError && error.message === 'Failed to fetch'
        ? 'Unable to connect to the inquiry server. Please check your connection and try again.'
        : error.message;
      if (formStatus) {
        formStatus.textContent = message;
        formStatus.style.color = '#e53e3e';
      }
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
