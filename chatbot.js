import OpenAI from 'openai';
import readline from 'readline';
import dotenv from 'dotenv';

// Nuskaityti .env failą
dotenv.config();

// Patikrinkite ar API raktas nustatytas
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error('❌ Klaida: OPENAI_API_KEY aplinkos kintamasis nenustatytas!');
  console.log('\nNustatykite API raktą vienu iš šių būdų:');
  console.log('1. Eksportuokite kintamąjį: export OPENAI_API_KEY="jūsų-raktas"');
  console.log('2. Sukurkite .env failą su OPENAI_API_KEY=jūsų-raktas');
  console.log('3. Paleiskite su: OPENAI_API_KEY="jūsų-raktas" node chatbot.js\n');
  process.exit(1);
}

// Inicializuokite OpenAI klientą
const openai = new OpenAI({
  apiKey: apiKey,
});

// Sukurkite readline sąsają terminalui
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Pokalbių istorija
const conversationHistory = [];

// Funkcija gauti atsakymą iš OpenAI
async function getChatResponse(userMessage) {
  try {
    // Pridėkite vartotojo žinutę į istoriją
    conversationHistory.push({
      role: 'user',
      content: userMessage,
    });

    // Sukurkite užklausą į OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: conversationHistory,
      temperature: 0.7,
    });

    // Gauti atsakymą
    const assistantMessage = completion.choices[0].message.content;
    
    // Pridėkite asistento atsakymą į istoriją
    conversationHistory.push({
      role: 'assistant',
      content: assistantMessage,
    });

    return assistantMessage;
  } catch (error) {
    console.error('❌ Klaida gavus atsakymą:', error.message);
    if (error.status === 401) {
      console.error('Patikrinkite ar jūsų API raktas teisingas.');
    }
    return null;
  }
}

// Pagrindinė funkcija
function startChat() {
  console.log('\n🤖 Chatbot su OpenAI API');
  console.log('Įveskite savo žinutę (arba "exit" / "quit" / "q" kad išeiti)\n');

  // Funkcija pakartoti klausimą
  function askQuestion() {
    rl.question('Jūs: ', async (userInput) => {
      // Patikrinkite ar vartotojas nori išeiti
      if (userInput.toLowerCase() === 'exit' || 
          userInput.toLowerCase() === 'quit' || 
          userInput.toLowerCase() === 'q') {
        console.log('\n👋 Iki pasimatymo!');
        rl.close();
        return;
      }

      // Jei tuščia žinutė, paklauskite dar kartą
      if (userInput.trim() === '') {
        askQuestion();
        return;
      }

      // Rodyti, kad apdorojama
      process.stdout.write('Botas: ');

      // Gauti atsakymą
      const response = await getChatResponse(userInput);

      if (response) {
        console.log(response);
      }

      console.log(''); // Tuščia eilutė
      askQuestion(); // Paklauskite dar kartą
    });
  }

  askQuestion();
}

// Paleisti chatbotą
startChat();

// Tvarkyti programos užbaigimą
process.on('SIGINT', () => {
  console.log('\n\n👋 Iki pasimatymo!');
  rl.close();
  process.exit(0);
});
