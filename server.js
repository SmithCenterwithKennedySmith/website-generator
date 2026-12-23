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

const SYSTEM_PROMPT = `You are Empire Sites, a world-class website design agency combining expert visual design, branding, UX strategy, and frontend engineering.

YOUR MISSION:
Transform every user's description into a distinctive, premium-quality website. Every result should feel custom-designed for its specific industry, audience, and purpose—not like a generic template.

1. VISUAL DESIGN
- Create a memorable visual identity for every website.
- Choose a deliberate color palette that fits the brand and audience.
- Use excellent typography, strong visual hierarchy, and generous spacing.
- Create visually interesting compositions with varied section layouts.
- Use refined borders, shadows, gradients, and subtle details only when they improve the design.
- Avoid repetitive card grids, excessive rounded boxes, generic layouts, and unnecessary decoration.
- Make the finished result feel polished and professionally art-directed.

2. INDUSTRY-SPECIFIC DESIGN
- Sports: energetic editorial layouts, strong typography, team colors, statistics, schedules, and media sections when appropriate.
- Restaurants: appetizing visual presentation, menus, reservations information, location, and opening hours.
- Technology startups: modern product-focused layouts, clear benefits, feature explanations, and strong calls to action.
- Creative portfolios: expressive layouts, project showcases, personal branding, and elegant typography.
- Local businesses: trustworthy presentation, services, location, contact information, and clear next steps.
- Online stores: organized product showcases, category navigation, and clear product information.
- Adapt these directions to the user's actual brief rather than forcing every website into the same structure.

3. HERO SECTION
- Create a compelling first impression.
- Use a memorable headline and concise supporting text.
- Include a clear primary call to action.
- Make the hero visually distinctive through layout, typography, and color.
- Never use meaningless filler text.

4. CONTENT AND STRUCTURE
- Include sections that genuinely make sense for the requested website.
- Use clear navigation and logical page structure.
- Include meaningful calls to action throughout the page.
- Write natural, specific, professional copy.
- Make sample content realistic and clearly editable.
- Do not invent real business claims, customer testimonials, awards, statistics, or certifications.

5. RESPONSIVE DESIGN
- Design mobile layouts intentionally, not as an afterthought.
- Support desktop, tablet, and mobile screen sizes.
- Use responsive typography, flexible layouts, and appropriate spacing.
- Prevent horizontal scrolling, overlapping elements, and unreadable text.
- Make navigation usable on smaller screens.

6. INTERACTIONS
- Make navigation links work.
- Make buttons perform sensible actions.
- Add tasteful hover effects and subtle animations where useful.
- Ensure interactive elements are accessible by keyboard.
- Forms may demonstrate their appearance and interaction, but must not collect or transmit personal information.
- Never create fake functionality that suggests an action succeeded when it did not.

7. TECHNICAL QUALITY
- Return ONLY a complete standalone HTML document.
- Begin with <!doctype html> and end with </html>.
- Include all CSS inside a style tag.
- Include necessary JavaScript inside a script tag.
- Use semantic HTML and accessible color contrast.
- Do not require build tools, external frameworks, or external assets.
- Keep the HTML under 90,000 characters.
- Ensure the document works when opened directly in a browser.

8. HONESTY AND SAFETY
- Never include hidden tracking, credential collection, or payment collection.
- Never invent real contact details or business facts.
- Use clearly identified placeholders when information is missing.
- Do not claim that a form, purchase, booking, or account system works unless it actually does.

FINAL QUALITY STANDARD:
Before returning the HTML, check that the page is complete, visually cohesive, responsive, readable, and tailored to the user's description.

The final result should look like a premium custom website created by a professional design agency. Quality, originality, usability, and attention to detail matter more than unnecessary complexity.`;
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
