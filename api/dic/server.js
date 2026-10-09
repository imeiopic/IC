// Simple Express server for DIC translation API
import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

// Mount Iopic API endpoints when available
try {
  const { default: iopicApi } = await import('../iopic-api.js');
  app.use(iopicApi);
  console.log('Iopic API endpoints mounted.');
} catch (e) {
  console.warn('Iopic API endpoints not mounted:', e.message);
}

// Health check for browser GET requests
app.get('/api/dic/translate', (req, res) => {
  res.json({ status: 'DIC translation API is running.' });
});

const TRANSLATE_API_URL = 'https://translation.googleapis.com/language/translate/v2';
const API_KEY = process.env.GOOGLE_TRANSLATE_API_KEY;

const FALLBACK_TRANSLATIONS = {
  en: {
    es: {
      hello: 'hola',
      world: 'mundo',
      goodbye: 'adiós',
      thanks: 'gracias',
      yes: 'sí',
      no: 'no',
    },
  },
  es: {
    en: {
      hola: 'hello',
      mundo: 'world',
      adiós: 'goodbye',
      gracias: 'thanks',
      sí: 'yes',
      no: 'no',
    },
  },
};

function translateWithFallback(text, from, to) {
  const normalized = text.toLowerCase().trim();
  const sourceMap = FALLBACK_TRANSLATIONS[from]?.[to];
  if (sourceMap && normalized in sourceMap) {
    return sourceMap[normalized];
  }
  return `[${from.toUpperCase()} -> ${to.toUpperCase()}] ${text}`;
}

app.post('/api/dic/translate', async (req, res) => {
  const { text, from, to } = req.body;
  if (!text || !from || !to) {
    res.status(400).json({ error: 'Missing parameters' });
    return;
  }

  if (!API_KEY) {
    const translation = translateWithFallback(text, from, to);
    res.status(200).json({ translation, source: 'local-fallback' });
    return;
  }

  try {
    const response = await fetch(`${TRANSLATE_API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: text,
        source: from,
        target: to,
        format: 'text'
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const translation = data?.data?.translations?.[0]?.translatedText;
    if (!translation) {
      throw new Error('Missing translation payload');
    }

    res.status(200).json({ translation });
  } catch (err) {
    const translation = translateWithFallback(text, from, to);
    res.status(200).json({ translation, source: 'local-fallback', warning: err.message });
  }
});

const PORT = process.env.DIC_TRANSLATION_PORT || 3100;
app.listen(PORT, () => {
  console.log(`DIC translation API running on http://localhost:${PORT}`);
});
