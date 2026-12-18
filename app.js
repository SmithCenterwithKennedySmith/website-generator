const $ = (id) => document.getElementById(id);
const promptBox = $('prompt');
const generateButton = $('generate');
const frame = $('site-frame');
const frameWrap = $('frame-wrap');
const emptyState = $('empty-state');
const notice = $('notice');
let currentHTML = '';
let previewMode = 'desktop';

$('year').textContent = new Date().getFullYear();
promptBox.addEventListener('input', () => $('char-count').textContent = `${promptBox.value.length} / 3000`);

document.querySelectorAll('[data-prompt]').forEach(button => {
  button.addEventListener('click', () => {
    promptBox.value = button.dataset.prompt;
    $('char-count').textContent = `${promptBox.value.length} / 3000`;
    promptBox.focus();
    setNotice('Template loaded. Add any details you want, then generate.', 'success');
  });
});

function setNotice(message, kind = '') {
  notice.className = `notice ${kind}`;
  notice.lastElementChild.textContent = message;
}
function setPreview(html) {
  currentHTML = html;
  frame.srcdoc = html;
  emptyState.classList.add('hidden');
  frameWrap.classList.remove('hidden');
  frameWrap.classList.toggle('mobile', previewMode === 'mobile');
  $('preview-subtitle').textContent = 'Generated from your description';
  $('preview-status').textContent = 'Your website is ready to preview';
  $('download').disabled = false;
  $('copy-code').disabled = false;
}

async function generate() {
  const prompt = promptBox.value.trim();
  if (prompt.length < 12) {
    setNotice('Add a little more detail so we know what to build.', 'error');
    promptBox.focus();
    return;
  }
  generateButton.disabled = true;
  generateButton.innerHTML = '<span class="spinner"></span> Building your website…';
  $('preview-status').textContent = 'Generating your custom website…';
  setNotice('Designing your layout, writing your content, and building the page.');
  try {
    const response = await fetch('/api/generate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not generate your website.');
    setPreview(data.html);
    try { localStorage.setItem('wg-last-html', data.html); localStorage.setItem('wg-last-prompt', prompt); } catch (_) {}
    setNotice('Your website is ready. Preview it, then export your HTML.', 'success');
  } catch (error) {
    $('preview-status').textContent = 'Waiting for your first website';
    setNotice(error.message, 'error');
  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML = '<span>✦</span> Generate my website <span class="arrow">→</span>';
  }
}

generateButton.addEventListener('click', generate);
promptBox.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') generate(); });

function setMode(mode) {
  previewMode = mode;
  $('desktop').classList.toggle('active', mode === 'desktop');
  $('mobile').classList.toggle('active', mode === 'mobile');
  $('desktop').setAttribute('aria-pressed', String(mode === 'desktop'));
  $('mobile').setAttribute('aria-pressed', String(mode === 'mobile'));
  frameWrap.classList.toggle('mobile', mode === 'mobile');
}
$('desktop').addEventListener('click', () => setMode('desktop'));
$('mobile').addEventListener('click', () => setMode('mobile'));

$('download').addEventListener('click', () => {
  if (!currentHTML) return;
  const blob = new Blob([currentHTML], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'my-website.html'; link.click();
  URL.revokeObjectURL(url);
});
$('copy-code').addEventListener('click', async () => {
  if (!currentHTML) return;
  try {
    await navigator.clipboard.writeText(currentHTML);
    setNotice('HTML copied to your clipboard.', 'success');
  } catch (_) { setNotice('Clipboard access was blocked by your browser. Use Export website instead.', 'error'); }
});
$('open-preview').addEventListener('click', () => {
  if (!currentHTML) { setNotice('Generate a website first to open its preview.', 'error'); return; }
  const blob = new Blob([currentHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
});

// Restore the last page in this browser when possible.
try {
  const savedHTML = localStorage.getItem('wg-last-html');
  const savedPrompt = localStorage.getItem('wg-last-prompt');
  if (savedHTML && savedPrompt) {
    promptBox.value = savedPrompt;
    $('char-count').textContent = `${savedPrompt.length} / 3000`;
    setPreview(savedHTML);
    setNotice('Your last website was restored from this browser.', 'success');
  }
} catch (_) {}
