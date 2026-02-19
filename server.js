import express from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Nuskaityti .env failą
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Patikrinkite ar API raktas nustatytas
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error('❌ Klaida: OPENAI_API_KEY aplinkos kintamasis nenustatytas!');
  console.log('Patikrinkite ar .env failas turi OPENAI_API_KEY');
  process.exit(1);
}

// Inicializuokite OpenAI klientą
const openai = new OpenAI({
  apiKey: apiKey,
});

// API endpoint chat užklausoms
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Žinutė negali būti tuščia' });
    }

    // Sukurti žinučių masyvą su istorija
    const messages = [
      ...history,
      {
        role: 'user',
        content: message.trim(),
      },
    ];

    // Sukurkite užklausą į OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      temperature: 0.7,
    });

    const assistantMessage = completion.choices[0].message.content;

    res.json({
      response: assistantMessage,
    });
  } catch (error) {
    console.error('OpenAI API klaida:', error);
    
    let errorMessage = 'Įvyko klaida gavus atsakymą';
    
    if (error.status === 401) {
      errorMessage = 'Netinkamas API raktas. Patikrinkite .env failą.';
    } else if (error.status === 429) {
      errorMessage = 'Per daug užklausų. Bandykite vėliau.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    res.status(error.status || 500).json({
      error: errorMessage,
    });
  }
});

// Serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start serverio
app.listen(PORT, () => {
  console.log(`🚀 Serveris veikia: http://localhost:${PORT}`);
  console.log(`📝 Naudokite šį adresą naršyklėje`);
});
