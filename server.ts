import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import OpenAI from 'openai';

const getFilename = () => {
  try {
    return fileURLToPath(import.meta.url);
  } catch {
    return '';
  }
};
const __filename = getFilename();
const __dirname = __filename ? path.dirname(__filename) : process.cwd();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// In-memory data stores
const users = new Map<string, any>();
const collections = new Map<string, any[]>();
const scanHistory = new Map<string, any[]>();

// Pre-populate demo user
const DEMO_USER = {
  id: '00000000-0000-0000-0000-000000000000',
  name: 'Flora Explorer',
  email: 'explorer@plantify.ai',
  image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80',
  joinedDate: 'May 2026',
  level: 5,
};
users.set(DEMO_USER.email, { ...DEMO_USER, password: 'password123' });

// Initialize NVIDIA AI Client (NVIDIA NIM OpenAI-compatible API)
function getNvidiaAI() {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey || apiKey.includes('YOUR_NVIDIA_API_KEY')) {
    return null;
  }
  return new OpenAI({
    apiKey,
    baseURL: 'https://integrate.api.nvidia.com/v1',
  });
}

// Initialize Gemini Client lazily as secondary
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('MY_GEMINI_API_KEY')) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// ──────────────────────────────────────────────
// API ROUTES (/api/v1)
// ──────────────────────────────────────────────

const router = express.Router();

// --- AUTH ROUTES ---
router.post('/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const cleanEmail = email.toLowerCase().trim();
  const existingUser = users.get(cleanEmail);

  if (existingUser && existingUser.password && existingUser.password !== password) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const user = existingUser || {
    id: 'user-' + Date.now(),
    name: email.split('@')[0] || 'Plant Explorer',
    email: cleanEmail,
    image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80',
    joinedDate: 'August 2026',
    level: 1,
    password,
  };

  if (!existingUser) {
    users.set(cleanEmail, user);
  }

  const token = 'token-' + Date.now();
  res.json({
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        joinedDate: user.joinedDate,
        level: user.level,
      },
      tokens: {
        accessToken: token,
        refreshToken: 'refresh-' + token,
        expiresIn: 3600,
      },
    },
  });
});

router.post('/auth/register', (req: Request, res: Response) => {
  const { email, password, fullName } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const cleanEmail = email.toLowerCase().trim();

  if (users.has(cleanEmail)) {
    res.status(400).json({ error: 'An account with this email already exists. Please sign in.' });
    return;
  }

  const newUser = {
    id: 'user-' + Date.now(),
    name: fullName ? fullName.trim() : cleanEmail.split('@')[0],
    email: cleanEmail,
    image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80',
    joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    level: 1,
    password,
  };
  users.set(cleanEmail, newUser);

  const token = 'token-' + Date.now();
  res.json({
    data: {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        image: newUser.image,
        joinedDate: newUser.joinedDate,
        level: newUser.level,
      },
      tokens: {
        accessToken: token,
        refreshToken: 'refresh-' + token,
        expiresIn: 3600,
      },
    },
  });
});

router.post('/auth/reset-password', (req: Request, res: Response) => {
  res.json({ data: { message: 'Reset email sent' } });
});

router.put('/auth/update-password', (req: Request, res: Response) => {
  res.json({ data: { message: 'Password updated successfully' } });
});

router.post('/auth/refresh', (req: Request, res: Response) => {
  res.json({
    data: {
      tokens: {
        accessToken: 'token-' + Date.now(),
        refreshToken: 'refresh-' + Date.now(),
        expiresIn: 3600,
      },
    },
  });
});

// --- PLANT SCAN & AI DIAGNOSIS ---
router.post('/plants/scan', async (req: Request, res: Response) => {
  const { imageBase64 } = req.body;
  const mode = req.query.mode || 'both';
  const isStream = req.query.stream === 'true';

  if (isStream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Analyzing plant image with Botanical AI...' })}\n\n`);
  }

  try {
    let resultData: any = null;
    const prompt = `Analyze this plant image. Mode requested: ${mode}.
Provide a strict JSON response matching this exact structure:
{
  "commonName": "Common Plant Name",
  "scientificName": "Scientific Name",
  "description": "Brief botanical overview of the plant.",
  "careInstructions": {
    "water": "Watering instructions",
    "light": "Lighting requirements",
    "soil": "Soil mix recommendation",
    "fertilizer": "Fertilizing schedule",
    "growthConditions": "Temperature and humidity preferences"
  },
  "funFact": "An interesting botanical fact about this plant.",
  "isToxic": false,
  "toxicityDetails": "Safe for pets" or "Harmful if ingested by pets",
  "matchScore": 96,
  "confidenceScore": 96,
  "speciesClassification": {
    "kingdom": "Plantae",
    "family": "Family Name",
    "genus": "Genus Name",
    "species": "Species Name"
  },
  "medicinalOrAgriculturalUses": "Air purification, ornamental houseplant.",
  "similarPlants": [
    { "name": "Similar Species Name", "imageAlt": "Similar plant description" }
  ],
  "healthAssessment": {
    "isHealthy": true,
    "diagnosis": "Healthy foliage" or "Disease name",
    "symptoms": ["Symptom 1"],
    "causes": ["Cause 1"],
    "treatment": ["Treatment step 1"],
    "prevention": ["Prevention tip 1"]
  }
}`;

    // 1. Try NVIDIA AI Model (meta/llama-3.2-11b-vision-instruct)
    const nvAi = getNvidiaAI();
    if (nvAi && imageBase64) {
      try {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        const formattedImageUrl = imageBase64.startsWith('data:')
          ? imageBase64
          : `data:${mimeType};base64,${cleanBase64}`;

        const completion = await nvAi.chat.completions.create({
          model: 'meta/llama-3.2-11b-vision-instruct',
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt + '\nIMPORTANT: Return strictly valid raw JSON only, no markdown markdown code fence.' },
                { type: 'image_url', image_url: { url: formattedImageUrl } },
              ],
            },
          ],
          temperature: 0.2,
          max_tokens: 1500,
        });

        const content = completion.choices[0]?.message?.content || '';
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          resultData = JSON.parse(jsonMatch[0]);
        }
      } catch (nvErr) {
        console.warn('NVIDIA AI Plant Scan failed, checking secondary model:', nvErr);
      }
    }

    // 2. Try Gemini AI Model if NVIDIA didn't return data
    if (!resultData) {
      const ai = getGenAI();
      if (ai && imageBase64) {
        try {
          const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
          const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
          const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
              {
                role: 'user',
                parts: [
                  { inlineData: { mimeType, data: cleanBase64 } },
                  { text: prompt },
                ],
              },
            ],
            config: {
              responseMimeType: 'application/json',
            },
          });

          const text = response.text;
          if (text) {
            resultData = JSON.parse(text);
          }
        } catch (geminiErr) {
          console.warn('Gemini AI Plant Scan failed:', geminiErr);
        }
      }
    }

    if (!resultData) {
      // Fallback response if AI is not configured or image processing fails
      resultData = {
        commonName: 'Monstera Deliciosa',
        scientificName: 'Monstera deliciosa',
        description: 'Popular tropical houseplant known for its natural leaf fenestrations.',
        careInstructions: {
          water: 'Every 1-2 weeks, allowing soil to dry out between waterings.',
          light: 'Medium to bright indirect light.',
          soil: 'Well-draining peat-based potting mix.',
          fertilizer: 'Balanced liquid fertilizer monthly in spring and summer.',
          growthConditions: '65°F - 85°F (18°C - 30°C) with moderate to high humidity.',
        },
        funFact: 'Monstera produces edible fruit in its native wild rainforests!',
        isToxic: true,
        toxicityDetails: 'Contains insoluble calcium oxalates which cause irritation if ingested by cats or dogs.',
        matchScore: 96,
        confidenceScore: 96,
        speciesClassification: {
          kingdom: 'Plantae',
          family: 'Araceae',
          genus: 'Monstera',
          species: 'M. deliciosa',
        },
        medicinalOrAgriculturalUses: 'Air purification, indoor aesthetic ornament.',
        similarPlants: [
          { name: 'Split-Leaf Philodendron', imageAlt: 'Similar tropical vine' },
          { name: 'Monstera Adansonii', imageAlt: 'Swiss cheese vine with small leaves' },
        ],
        healthAssessment: {
          isHealthy: mode !== 'diagnose',
          diagnosis: mode === 'diagnose' ? 'Minor Chlorosis (Yellowing Leaves)' : 'Healthy Foliage',
          symptoms: mode === 'diagnose' ? ['Yellowing on lower leaves', 'Slight leaf tip browning'] : ['Vibrant green leaves', 'Sturdy stems'],
          causes: mode === 'diagnose' ? ['Slight overwatering or nitrogen shortage'] : ['Optimal light and moisture balance'],
          treatment: mode === 'diagnose' ? ['Allow soil to dry completely', 'Apply balanced liquid fertilizer'] : ['Maintain regular watering routine'],
          prevention: mode === 'diagnose' ? ['Ensure pot has drainage holes'] : ['Avoid direct afternoon sun'],
        },
      };
    }

    // Attach image and alias fields for backward compatibility
    resultData.imageUrl = imageBase64 || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&q=80';
    resultData.name = resultData.commonName || resultData.name;
    resultData.confidence = resultData.confidenceScore || resultData.matchScore || 95;
    resultData.care = resultData.careInstructions || resultData.care;
    resultData.diagnosis = resultData.healthAssessment || resultData.diagnosis;

    if (isStream) {
      res.write(`data: ${JSON.stringify({ type: 'result', data: { plantData: resultData } })}\n\n`);
      res.end();
    } else {
      res.json({ data: { plantData: resultData } });
    }
  } catch (err: any) {
    console.error('Scan error:', err);
    if (isStream) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: err.message || 'Analysis failed' })}\n\n`);
      res.end();
    } else {
      res.status(500).json({ error: err.message || 'Scan failed' });
    }
  }
});

// --- SEARCH PLANTS ---
router.get('/plants/search', (req: Request, res: Response) => {
  const query = (req.query.q as string || '').toLowerCase();
  const samplePlants = [
    {
      id: 'p1',
      name: 'Monstera Deliciosa',
      scientificName: 'Monstera deliciosa',
      image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&q=80',
      category: 'Indoor',
      difficulty: 'Easy',
    },
    {
      id: 'p2',
      name: 'Fiddle Leaf Fig',
      scientificName: 'Ficus lyrata',
      image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=600&q=80',
      category: 'Indoor Tree',
      difficulty: 'Moderate',
    },
    {
      id: 'p3',
      name: 'Snake Plant',
      scientificName: 'Sansevieria trifasciata',
      image: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bf6?w=600&q=80',
      category: 'Succulent',
      difficulty: 'Very Easy',
    },
    {
      id: 'p4',
      name: 'Peace Lily',
      scientificName: 'Spathiphyllum',
      image: 'https://images.unsplash.com/photo-1593691509543-c55fb32e7355?w=600&q=80',
      category: 'Flowering',
      difficulty: 'Easy',
    },
  ];

  const results = samplePlants.filter(p =>
    p.name.toLowerCase().includes(query) || p.scientificName.toLowerCase().includes(query)
  );

  res.json({ data: results });
});

// --- CHAT MESSAGE (AI Assistant) ---
router.post('/chat/message', async (req: Request, res: Response) => {
  const { message, imageBase64 } = req.body;

  try {
    let reply = '';
    const systemPrompt = `You are Plantify AI, a friendly expert botanist and plant doctor powered by NVIDIA AI. Answer concisely and accurately in markdown format.`;

    // 1. Try NVIDIA AI
    const nvAi = getNvidiaAI();
    if (nvAi) {
      try {
        if (imageBase64) {
          const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
          const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
          const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
          const formattedImageUrl = imageBase64.startsWith('data:')
            ? imageBase64
            : `data:${mimeType};base64,${cleanBase64}`;

          const completion = await nvAi.chat.completions.create({
            model: 'meta/llama-3.2-11b-vision-instruct',
            messages: [
              { role: 'system', content: systemPrompt },
              {
                role: 'user',
                content: [
                  { type: 'text', text: message },
                  { type: 'image_url', image_url: { url: formattedImageUrl } },
                ],
              },
            ],
            max_tokens: 1000,
          });
          reply = completion.choices[0]?.message?.content || '';
        } else {
          const completion = await nvAi.chat.completions.create({
            model: 'nvidia/llama-3.1-nemotron-70b-instruct',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: message },
            ],
            max_tokens: 1000,
          });
          reply = completion.choices[0]?.message?.content || '';
        }
      } catch (nvErr) {
        console.warn('NVIDIA Chat error, checking secondary model:', nvErr);
      }
    }

    // 2. Try Gemini AI if reply is still empty
    if (!reply) {
      const ai = getGenAI();
      if (ai) {
        try {
          const parts: any[] = [];
          if (imageBase64) {
            const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
            const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
            parts.push({ inlineData: { mimeType: mimeMatch ? mimeMatch[1] : 'image/jpeg', data: cleanBase64 } });
          }
          parts.push({
            text: `You are Plantify AI, a friendly expert botanist and plant doctor. Answer concisely and accurately in markdown format: ${message}`,
          });

          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts }],
          });

          reply = response.text || '';
        } catch (geminiErr) {
          console.warn('Gemini Chat error:', geminiErr);
        }
      }
    }

    if (!reply) {
      reply = `**Plantify Assistant**: Thank you for asking about "${message}". As a general rule, ensure your plant receives bright indirect sunlight and well-draining soil, and water whenever the top 2 inches of soil feel dry.`;
    }

    res.json({
      data: {
        reply,
        sessionId: 'session-' + Date.now(),
      },
    });
  } catch (err: any) {
    console.error('Chat error:', err);
    res.json({
      data: {
        reply: `I encountered a slight issue analyzing your request, but feel free to ask me any other question about plant care, watering, or disease treatment!`,
        sessionId: 'session-fallback',
      },
    });
  }
});

router.delete('/chat/sessions/:sessionId', (_req: Request, res: Response) => {
  res.json({ data: { success: true } });
});

// --- COLLECTION ROUTES ---
router.get('/collection', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  const userKey = authHeader || 'default-user';
  const userPlants = collections.get(userKey) || [
    {
      id: 'c1',
      name: 'Monstera Deliciosa',
      scientificName: 'Monstera deliciosa',
      image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&q=80',
      tags: ['Indoor', 'Living Room'],
      addedAt: '2026-08-01',
      healthStatus: 'Healthy',
    },
    {
      id: 'c2',
      name: 'Snake Plant',
      scientificName: 'Sansevieria trifasciata',
      image: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bf6?w=600&q=80',
      tags: ['Bedroom', 'Low Light'],
      addedAt: '2026-08-05',
      healthStatus: 'Healthy',
    },
  ];

  res.json({
    data: userPlants,
    meta: { page: 1, limit: 20, total: userPlants.length },
  });
});

router.get('/collection/:id', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || 'default-user';
  const existing = collections.get(authHeader) || [];
  const plant = existing.find(p => p.id === req.params.id);
  if (!plant) {
    res.status(404).json({ error: 'Plant not found in collection' });
    return;
  }
  res.json({ data: plant });
});

router.post('/collection', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || 'default-user';
  const plant = {
    id: 'col-' + Date.now(),
    ...req.body,
    addedAt: new Date().toISOString(),
  };

  const existing = collections.get(authHeader) || [];
  existing.unshift(plant);
  collections.set(authHeader, existing);

  res.json({ data: plant });
});

router.put('/collection/:id', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || 'default-user';
  const existing = collections.get(authHeader) || [];
  const index = existing.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Plant not found in collection' });
    return;
  }
  existing[index] = { ...existing[index], ...req.body };
  collections.set(authHeader, existing);
  res.json({ data: existing[index] });
});

router.delete('/collection/:id', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || 'default-user';
  const existing = collections.get(authHeader) || [];
  const updated = existing.filter(p => p.id !== req.params.id);
  collections.set(authHeader, updated);

  res.json({ data: { success: true } });
});

// --- SCANS ROUTES ---
router.get('/scans', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || 'default-user';
  const history = scanHistory.get(authHeader) || [];
  res.json({
    data: history,
    meta: { page: 1, limit: 20, total: history.length }
  });
});

router.post('/scans', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || 'default-user';
  const newScan = {
    id: 'scan-' + Date.now(),
    created_at: new Date().toISOString(),
    image_url: req.body.imageUrl || req.body.image_url,
    data: req.body.data,
    type: req.body.type || 'identify',
  };

  const existing = scanHistory.get(authHeader) || [];
  existing.unshift(newScan);
  scanHistory.set(authHeader, existing);

  res.json({ data: newScan });
});

router.get('/scans/recent', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || 'default-user';
  const userScans = scanHistory.get(authHeader);

  if (userScans && userScans.length > 0) {
    res.json({ data: userScans.slice(0, 5) });
    return;
  }

  res.json({
    data: [
      {
        id: 's1',
        name: 'Monstera Deliciosa',
        scientific_name: 'Monstera deliciosa',
        image_url: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&q=80',
        scannedAt: '2 hours ago',
      },
      {
        id: 's2',
        name: 'Fiddle Leaf Fig',
        scientific_name: 'Ficus lyrata',
        image_url: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=600&q=80',
        scannedAt: 'Yesterday',
      },
    ],
  });
});

router.post('/tools/water-calculator', (req: Request, res: Response) => {
  const { potSize } = req.body;
  const size = Number(potSize) || 6;
  const days = Math.max(3, Math.round(14 - size / 2));
  const amountMl = Math.round(size * 75);

  res.json({
    data: {
      frequency: `Every ${days} days`,
      amount: `${amountMl} ml (${Math.round(amountMl / 30)} oz)`,
    },
  });
});

app.use('/api/v1', router);

// ──────────────────────────────────────────────
// VITE / STATIC SERVING
// ──────────────────────────────────────────────

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, port: 3000, host: '0.0.0.0' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
