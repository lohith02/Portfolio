const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const apiRoot = isLocal && window.location.port !== '4173'
  ? 'http://localhost:4173'
  : (window.PORTFOLIO_API_URL || window.location.origin);

const loginForm = document.querySelector('#admin-login-form');
const statusElement = document.querySelector('#admin-status');
const inquiryList = document.querySelector('#inquiry-list');

function setStatus(message) {
  if (statusElement) statusElement.textContent = message;
}

if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(loginForm).entries());
    setStatus('Signing in...');

    try {
      const response = await fetch(`${apiRoot}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: isLocal && window.location.port !== '4173' ? 'include' : 'same-origin',
        body: JSON.stringify(payload)
      });
      const text = await response.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (e) {
        throw new Error(`Server error (${response.status}): ${text.slice(0, 100)}`);
      }
      if (!response.ok) throw new Error(result.message || 'Unable to sign in');

      if (result.token) {
        localStorage.setItem('portfolio_admin_token', result.token);
      }

      setStatus('Signed in. Loading inquiries...');
      window.location.href = '/admin.html';
    } catch (error) {
      setStatus(error.message);
    }
  });
}

function renderInquiry(inquiry) {
  const card = document.createElement('article');
  card.className = 'inquiry-card';
  card.innerHTML = `
    <header><h2></h2><time></time></header>
    <div class="inquiry-meta"><span class="service"></span><span class="date"></span><span class="location"></span><span class="budget"></span><span class="email"></span></div>
    <p class="details"></p>
  `;
  card.querySelector('h2').textContent = inquiry.name || 'Anonymous';
  const dateVal = inquiry.created_at ? new Date(inquiry.created_at).toLocaleString() : 'Date not recorded';
  card.querySelector('time').textContent = dateVal;
  card.querySelector('.service').textContent = inquiry.service || 'Service not specified';
  card.querySelector('.date').textContent = inquiry.event_date || 'Shoot date not specified';
  card.querySelector('.location').textContent = inquiry.location || 'Location not specified';
  card.querySelector('.budget').textContent = inquiry.budget ? `Budget: ${inquiry.budget}` : 'Budget not specified';
  card.querySelector('.email').textContent = inquiry.email || '';
  card.querySelector('.details').textContent = inquiry.details || '';
  return card;
}

if (inquiryList) {
  const token = localStorage.getItem('portfolio_admin_token');
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  fetch(`${apiRoot}/api/admin/inquiries`, {
    headers,
    credentials: isLocal && window.location.port !== '4173' ? 'include' : 'same-origin'
  })
    .then(async (response) => {
      if (response.status === 401) {
        localStorage.removeItem('portfolio_admin_token');
        window.location.href = '/admin-login.html';
        return null;
      }
      const text = await response.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (e) {
        throw new Error(`Server response error (${response.status}): ${text.slice(0, 100)}`);
      }
      if (!response.ok) throw new Error(result.message || 'Unable to load inquiries');
      return result;
    })
    .then((result) => {
      if (!result) return;
      const inquiries = Array.isArray(result.inquiries) ? result.inquiries : [];
      inquiryList.replaceChildren(...inquiries.map(renderInquiry));
      setStatus(inquiries.length ? `${inquiries.length} inquiries found` : 'No inquiries yet.');
    })
    .catch((error) => setStatus(error.message));
}

document.querySelector('#admin-logout')?.addEventListener('click', async () => {
  const token = localStorage.getItem('portfolio_admin_token');
  localStorage.removeItem('portfolio_admin_token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  await fetch(`${apiRoot}/api/admin/logout`, {
    method: 'POST',
    headers,
    credentials: isLocal && window.location.port !== '4173' ? 'include' : 'same-origin'
  });
  window.location.href = '/admin-login.html';
});
