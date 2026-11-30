const statusEl = document.querySelector('#status');
const outputEl = document.querySelector('#output');

async function callApi(path, method) {
  statusEl.textContent = `Loading ${method} ${path} ...`;
  statusEl.className = '';
  outputEl.textContent = '';

  try {
    const response = await fetch(path, { method });
    statusEl.textContent = `${method} ${path} → ${response.status} ${response.statusText}`;
    statusEl.className = response.ok ? 'ok' : 'error';

    const contentType = response.headers.get('Content-Type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      outputEl.textContent = JSON.stringify(data, null, 2);
    } else {
      outputEl.textContent = await response.text();
    }
  } catch (error) {
    statusEl.textContent = `Request failed: ${error.message}`;
    statusEl.className = 'error';
  }
}

document.querySelectorAll('button[data-path]').forEach((button) => {
  button.addEventListener('click', () => {
    callApi(button.dataset.path, button.dataset.method || 'GET');
  });
});