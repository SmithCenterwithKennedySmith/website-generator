
const $ = (id) => document.getElementById(id);
const promptBox = $('prompt');
const generateButton = $('generate');
const frame = $('site-frame');
const frameWrap = $('frame-wrap');
const emptyState = $('empty-state');
const notice = $('notice');

let currentHTML = '';
let previewMode = 'desktop';
const editHeading = $('edit-heading');
const editDescription = $('edit-description');
const applyEditsButton = $('apply-edits');

$('year').textContent = new Date().getFullYear();

promptBox.addEventListener('input', () => {
  $('char-count').textContent = `${promptBox.value.length} / 3000`;
});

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

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function buildWebsite(prompt) {
  const text = prompt.toLowerCase();

  let title = 'Your New Business';
  let category = 'Welcome to our website';
  let accent = '#7294ff';
  let dark = '#101a2c';

  if (text.includes('sport') || text.includes('football')) {
    title = 'Sports Central';
    category = 'Your home for sports';
    accent = '#d9ad52';
    dark = '#101a2c';
  } else if (text.includes('restaurant') || text.includes('food')) {
    title = 'The Neighborhood Table';
    category = 'Fresh food. Great experiences.';
    accent = '#d18a53';
    dark = '#28251f';
  } else if (text.includes('portfolio') || text.includes('creative')) {
    title = 'Creative Studio';
    category = 'Ideas brought to life';
    accent = '#a58bff';
    dark = '#17152a';
  } else if (text.includes('startup') || text.includes('technology')) {
    title = 'Future Forward';
    category = 'Building what comes next';
    accent = '#52cbb5';
    dark = '#101d29';
  } else if (text.includes('store') || text.includes('shop')) {
    title = 'The Modern Store';
    category = 'Discover something new';
    accent = '#e49aaf';
    dark = '#28202a';
  }

  if (text.includes('new orleans')) {
    title = 'New Orleans Company';
  }

  const safeTitle = escapeHTML(title);
  const safeCategory = escapeHTML(category);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeTitle}</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:Arial,sans-serif;color:#182033;background:#fff}
header{background:${dark};color:white;padding:22px 7%;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:15px}
.logo{font-size:22px;font-weight:800}
nav a{color:white;text-decoration:none;margin-left:20px;font-size:14px}
.hero{background:${dark};color:white;padding:100px 8%;text-align:center}
.hero .tag{color:${accent};font-weight:bold;text-transform:uppercase;letter-spacing:2px}
.hero h1{font-size:clamp(38px,7vw,68px);max-width:850px;margin:20px auto;line-height:1.08}
.hero p{font-size:18px;color:#c5ccda;max-width:650px;margin:0 auto 30px;line-height:1.7}
.btn{display:inline-block;background:${accent};color:#111;text-decoration:none;padding:15px 27px;border-radius:7px;font-weight:bold}
section{padding:75px 8%;text-align:center}
section h2{font-size:34px;margin:0 0 18px}
.intro{max-width:700px;margin:0 auto 40px;color:#657084;line-height:1.8}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:22px;max-width:1050px;margin:auto}
.card{padding:30px 24px;border:1px solid #e7eaf0;border-radius:12px;text-align:left;background:#fff}
.card .symbol{font-size:30px;color:${accent}}
.card h3{margin-bottom:10px}
.card p{color:#657084;line-height:1.7}
.about{background:#f5f7fa}
.contact{background:${dark};color:white}
.contact p{color:#c5ccda;line-height:1.8}
footer{background:#0b1020;color:#aab2c2;text-align:center;padding:25px}
@media(max-width:600px){
header{padding:20px}
nav a{margin:0 10px 0 0}
.hero{padding:75px 22px}
section{padding:55px 22px}
}
</style>
</head>
<body>
<header>
<div class="logo">${safeTitle}</div>
<nav>
<a href="#home">Home</a>
<a href="#services">Services</a>
<a href="#about">About</a>
<a href="#contact">Contact</a>
</nav>
</header>
<main>
<div class="hero" id="home">
<div class="tag">${safeCategory}</div>
<h1>Welcome to ${safeTitle}</h1>
<p>Discover what makes us different. We're here to bring great ideas, excellent service, and memorable experiences together.</p>
<a class="btn" href="#services">Explore More</a>
</div>
<section id="services">
<h2>What We Offer</h2>
<p class="intro">Everything you need, brought together in one place. Explore what we can do for you.</p>
<div class="cards">
<div class="card"><div class="symbol">✦</div><h3>Quality</h3><p>We focus on delivering excellent results and creating experiences that matter.</p></div>
<div class="card"><div class="symbol">◆</div><h3>Innovation</h3><p>Fresh ideas and thoughtful solutions help us move forward.</p></div>
<div class="card"><div class="symbol">★</div><h3>Experience</h3><p>Our goal is to make every interaction simple, enjoyable, and valuable.</p></div>
</div>
</section>
<section class="about" id="about">
<h2>About Us</h2>
<p class="intro">We're passionate about what we do. Our mission is to create something meaningful for the people and communities we serve.</p>
<div class="cards">
<div class="card"><h3>Our Mission</h3><p>To deliver outstanding work and build lasting relationships.</p></div>
<div class="card"><h3>Our Vision</h3><p>To keep growing, improving, and making a positive difference.</p></div>
</div>
</section>
<section class="contact" id="contact">
<h2>Let's Connect</h2>
<p>Have a question or want to learn more? We'd love to hear from you.</p>
<a class="btn" href="mailto:hello@example.com">Contact Us</a>
</section>
</main>
<footer>
<p>© ${new Date().getFullYear()} ${safeTitle}. All rights reserved.</p>
<p>Website created with Website Generator.</p>
</footer>
</body>
</html>`;
}

function setPreview(html) {
  currentHTML = html;
  const parsed = new DOMParser().parseFromString(html, 'text/html');
editHeading.value = parsed.querySelector('h1')?.textContent.trim() || '';
editDescription.value = parsed.querySelector('main p')?.textContent.trim() || parsed.querySelector('p')?.textContent.trim() || '';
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

  try {
const response = await fetch('/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt })
});

const data = await response.json();

if (!response.ok) {
  throw new Error(data.error || 'Website generation failed.');
}

const html = data.html;
    setPreview(html);

    try {
      localStorage.setItem('wg-last-html', html);
      localStorage.setItem('wg-last-prompt', prompt);
    } catch (_) {}

    setNotice('Your website is ready! Preview it or export your HTML.', 'success');
  } catch (error) {
    setNotice('Something went wrong: ' + error.message, 'error');
  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML = '<span>✦</span> Generate my website <span class="arrow">→</span>';
  }
}

generateButton.addEventListener('click', generate);
applyEditsButton.addEventListener('click', () => {
  if (!currentHTML) {
    setNotice('Generate a website first before editing.', 'error');
    return;
  }

  const parsed = new DOMParser().parseFromString(currentHTML, 'text/html');
  const heading = parsed.querySelector('h1');
  const description = parsed.querySelector('main p') || parsed.querySelector('p');

  if (heading && editHeading.value.trim()) {
    heading.textContent = editHeading.value.trim();
  }

  if (description && editDescription.value.trim()) {
    description.textContent = editDescription.value.trim();
  }

  const updatedHTML = '<!DOCTYPE html>\n' + parsed.documentElement.outerHTML;
  setPreview(updatedHTML);

  try {
    localStorage.setItem('wg-last-html', updatedHTML);
  } catch (_) {}

  setNotice('Your changes have been applied!', 'success');
});

promptBox.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') generate();
});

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
  link.href = url;
  link.download = 'my-website.html';
  link.click();
  URL.revokeObjectURL(url);
});

$('copy-code').addEventListener('click', async () => {
  if (!currentHTML) return;
  try {
    await navigator.clipboard.writeText(currentHTML);
    setNotice('HTML copied to your clipboard.', 'success');
  } catch (_) {
    setNotice('Clipboard access was blocked. Use Export website instead.', 'error');
  }
});

$('open-preview').addEventListener('click', () => {
  if (!currentHTML) {
    setNotice('Generate a website first to open its preview.', 'error');
    return;
  }
  const blob = new Blob([currentHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
});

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


