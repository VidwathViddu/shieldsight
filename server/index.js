const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

async function generateWithGemini(prompt) {
  if (!GEMINI_API_KEY) {
    return {
      ok: false,
      status: 500,
      payload: {
        error: {
          message: 'Missing GEMINI_API_KEY in server/.env.',
        },
      },
    };
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  const payload = await response.json();
  return { ok: response.ok, status: response.status, payload };
}

function buildErrorMessage(payload, status) {
  const apiMessage = payload?.error?.message;

  if (status === 403) {
    return (
      apiMessage ||
      'Gemini rejected the request with 403. The API key may be blocked, leaked, restricted, or missing Gemini API access.'
    );
  }

  if (status === 429) {
    return (
      apiMessage ||
      'Gemini returned 429 Too Many Requests. This usually means you hit an RPM, TPM, or daily quota limit for the project. Wait a bit and try again, or use a project/key with available quota.'
    );
  }

  return apiMessage || 'Gemini API request failed.';
}

app.post('/gemini', async (req, res) => {
  const { assetDetails } = req.body;

  try {
    const result = await generateWithGemini(
      `Explain why this sports media asset is flagged as unauthorized: ${assetDetails}`
    );

    console.log('Gemini API response:', result.payload);

    if (!result.ok) {
      return res.status(result.status).json({
        error: buildErrorMessage(result.payload, result.status),
        details: result.payload?.error || null,
      });
    }

    const text = result.payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    return res.json({ result: text || 'No response text returned from Gemini.' });
  } catch (error) {
    console.error('Error in /gemini:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/anthropic', async (req, res) => {
  const msg = req.body?.messages?.[0]?.content;

  try {
    const result = await generateWithGemini(msg);

    console.log('Anthropic route Gemini API response:', result.payload);

    if (!result.ok) {
      return res.status(result.status).json({
        error: buildErrorMessage(result.payload, result.status),
        details: result.payload?.error || null,
      });
    }

    return res.json(result.payload);
  } catch (error) {
    console.error('Error in /anthropic:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3001, () => console.log('Server running on port 3001'));
