# OpenAI Chatbot

Terminalinis chatbot, naudojantis OpenAI API.

## Instaliacija

1. Įdiekite priklausomybes:
```bash
npm install
```

## Naudojimas

### Būdas 1: Eksportuoti API raktą
```bash
export OPENAI_API_KEY="jūsų-openai-api-raktas"
npm start
```

### Būdas 2: Nustatyti tiesiogiai paleidžiant
```bash
OPENAI_API_KEY="jūsų-openai-api-raktas" npm start
```

### Būdas 3: Naudoti .env failą (reikia dotenv paketo)
Sukurkite `.env` failą su:
```
OPENAI_API_KEY=jūsų-openai-api-raktas
```

## Kaip naudotis

1. Paleiskite chatbotą naudodami vieną iš aukščiau paminėtų būdų
2. Įveskite savo klausimą arba žinutę
3. Botas atsakys
4. Norėdami išeiti, įveskite: `exit`, `quit` arba `q`

## Pastabos

- Chatbotas naudoja GPT-3.5-turbo modelį
- Pokalbių istorija išsaugoma sesijos metu
- API raktą galite gauti iš [OpenAI platformos](https://platform.openai.com/api-keys)
