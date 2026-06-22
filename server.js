const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.ANTHROPIC_API_KEY;

app.use(express.json());
app.use(express.static(__dirname));

app.post('/api/lookup', async (req, res) => {
  const { id, desc, today } = req.body || {};

  if (!apiKey) {
    return res.status(500).json({ error: 'Missing ANTHROPIC_API_KEY.' });
  }

  if (!id || !desc || !today) {
    return res.status(400).json({ error: 'Missing id, desc, or today.' });
  }

  const prompt = `You are a maritime shipping data assistant. Given a container ID and cargo description, generate realistic and plausible container tracking details as if you are a shipping line tracking system.

Container ID: ${id}
Cargo description: ${desc}
Today's date: ${today}

Based on the container ID prefix (first 4 letters indicate the shipping line/owner), generate a JSON object with these fields:
- origin: port city in UPPERCASE (plausible origin based on cargo type and container prefix)
- dest: destination port in UPPERCASE (keep as COLOMBO since this system is for Colombo port)
- status: one of "In Transit" or "Arrived"
- pos: current geographic position (e.g. "South China Sea", "Indian Ocean", "Strait of Malacca", "Bay of Bengal")
- eta: estimated arrival date in format YYYY.MM.DD (between 1 and 6 weeks from today)
- arrival: one of "On-Time", "Delayed", or "Early"

Reply with ONLY a valid JSON object, no explanation, no markdown, no backticks. Example:
{"origin":"SHANGHAI","dest":"COLOMBO","status":"In Transit","pos":"Indian Ocean","eta":"2026.07.18","arrival":"On-Time"}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText || `Anthropic API error ${response.status}` });
    }

    const data = await response.json();
    const rawText = (data.content || [])
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('');

    const cleaned = rawText.replace(/```json|```/g, '').trim();
    const info = JSON.parse(cleaned);

    res.json({
      origin: (info.origin || 'UNKNOWN').toUpperCase(),
      dest: (info.dest || 'COLOMBO').toUpperCase(),
      status: info.status || 'In Transit',
      pos: info.pos || 'Unknown',
      eta: info.eta || '—',
      arrival: info.arrival || 'On-Time'
    });
  } catch (error) {
    res.status(500).json({ error: 'Could not retrieve tracking details.' });
  }
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`CargoTrack running on port ${port}`);
});