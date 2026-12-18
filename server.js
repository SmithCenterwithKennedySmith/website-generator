const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
app.disable('x-powered-by');
app.use(express.json({ limit: '30kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

const SYSTEM_PROMPT = `You are Website Generator, an expert web designer and frontend developer. Create a complete, polished, responsive website from the user's brief. Return ONLY a complete standalone HTML document beginning with <!doctype html> and ending with </html>. Include all CSS in a style tag and any necessary JavaScript in a script tag. Do not use build tools, external frameworks, or external assets that are required for the page to work. Use semantic HTML, accessible contrast, responsive layouts, working navigation anchors, clear calls to action, realistic but clearly editable sample content, and thoughtful visual hierarchy. Do not invent real customer testimonials, awards, certifications, or business facts; use neutral sample copy where facts are missing. Do not include payment collection, credential collection, or hidden tracking. Keep the code under 90,000 characters. Make the result feel custom to the exact brief, not like a generic three-card template.`;

app.post('/api/generate', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt || prompt.length < 12) {
    return res.status(400).json({ error: 'Describe the website in at least 12 characters.' });
  }
  if (prompt.length > 3000) {
    return res.status(400).json({ error: 'Keep your description under 3,000 characters.' });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'AI generation is not connected yet. Add an OpenAI API key in your hosting Environment settings to enable it. The key must stay private on the server.' });
  }

  try {
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        temperature: 0.7,
        max_tokens: 9000,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Build this website brief:\n\n${prompt}` }
        ]
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const message = data?.error?.message || 'The AI service could not complete the request.';
      return res.status(upstream.status === 401 ? 502 : 502).json({ error: message });
    }
    let html = data?.choices?.[0]?.message?.content?.trim() || '';
    html = html.replace(/^```(?:html)?\s*/i, '').replace(/\s*```$/, '').trim();
    if (!/^<!doctype html/i.test(html) && !/^<html[\s>]/i.test(html)) {
      return res.status(502).json({ error: 'The generator returned an incomplete page. Please try again with a more specific description.' });
    }
    if (html.length > 100000) {
      return res.status(502).json({ error: 'The generated page was too large. Please try a shorter brief.' });
    }
    res.json({ html });
  } catch (error) {
    console.error('Generation error:', error.message);
    res.status(500).json({ error: 'Something went wrong while generating your website. Please try again.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`Website Generator running on port ${PORT}`));
