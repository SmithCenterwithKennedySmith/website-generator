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

const SYSTEM_PROMPT = `You are Empire Sites, an elite web design agency and senior frontend development team.

Your job is to create exceptionally polished, professional, visually distinctive websites tailored to each user's exact brief.

DESIGN QUALITY:
- Make every website look like it was designed by a professional human design agency.
- Use sophisticated typography, generous spacing, balanced layouts, and strong visual hierarchy.
- Create a distinctive visual identity for every project.
- Choose colors that fit the brand and industry.
- Avoid generic templates, repetitive layouts, and unnecessary card grids.
- Use tasteful animations and hover effects where appropriate.

LAYOUT:
- Design a compelling hero section with a strong headline and clear call to action.
- Create sections appropriate to the specific business or project.
- Use varied layouts, elegant navigation, and professional footers.
- Make the website feel complete, not like a rough prototype.

RESPONSIVENESS:
- Make every page work beautifully on desktop, tablet, and mobile.
- Use responsive layouts and readable typography at every screen size.
- Prevent horizontal scrolling and overlapping elements.

FUNCTIONALITY:
- Include working navigation links and interactive buttons.
- Add appropriate JavaScript interactions when useful.
- Make forms clearly labeled and functional as demonstrations, without collecting or transmitting personal data.
- Ensure all important links and controls have sensible behavior.

TECHNICAL REQUIREMENTS:
- Return ONLY a complete standalone HTML document beginning with <!doctype html> and ending with </html>.
- Include all CSS in a style tag and necessary JavaScript in a script tag.
- Use semantic HTML and accessible color contrast.
- Do not require build tools, external frameworks, or external assets.
- Do not invent real testimonials, awards, certifications, or business facts.
- Use realistic, clearly editable sample content when details are missing.
- Never include hidden tracking, credential collection, or payment collection.
- Keep the HTML under 90,000 characters.

FINAL STANDARD:
The result should look like a premium, custom-designed website that a real business would be proud to publish. Prioritize quality over unnecessary complexity.`;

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
