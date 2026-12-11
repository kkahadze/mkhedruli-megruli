# Mkhedruli - Mingrelian Translator

A modern Next.js application for translating Mingrelian text to Georgian and English using AI models, defaulting to GPT-6 Astra with reasoning set to low and ultrafast processing.

## Features

- 🌐 Translate Mingrelian to English or Georgian
- 🤖 Support for multiple AI models, including GPT-6 Astra, GPT-6.1 Sol, GPT-6 Sol, and Claude Sonnet 4.5
- 💾 Save API keys locally in browser
- 🎨 Clean, minimalist UI with two-column layout
- 📱 Responsive design
- 🔄 Automatic transliteration to latinized script

## Optional Tsova Tush preview

The public picker hides Tsova Tush by default. To try it locally, start a compatible Argo backend with both language packs enabled and allow the origin `http://127.0.0.1:3017`. Then run the frontend with the preview flag.

```sh
NEXT_PUBLIC_TSOVA_PREVIEW=on NEXT_PUBLIC_API_URL=http://127.0.0.1:8785 npm run dev -- --hostname 127.0.0.1 --port 3017
```

Open [the local translator](http://127.0.0.1:3017/), select Mingrelian → Tsova Tush and enter `მა ნინო მჯოხო. სი მუჭო რექ?`. Check that the answer appears in Mkhedruli with Latin underneath, then swap languages. The browser sends one request per translation. The backend connects these two languages through English using up to two model calls with the default server-funded settings.

## Getting Started

### Installation

```bash
# Install dependencies
npm install
# or
yarn install
# or
pnpm install
```

### Running the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## Usage

1. **Enter API Keys (Optional)**: Add your OpenAI or Anthropic API keys if you want to override the server-side defaults
2. **Select Model**: Choose between GPT-6 Astra (default), GPT-6.1 Sol, GPT-6 Sol, or Claude Sonnet 4.5
3. **Input Text**: Enter Mingrelian text in the left panel (latinized or mkhedruli script)
4. **Choose Target**: Select English or Georgian as target language
5. **Translate**: Click the translate button
6. **View Results**: See the translation in the right panel

## Project Structure

```
mkhedruli-megruli/
├── app/
│   ├── layout.tsx       # Root layout with navbar
│   ├── page.tsx         # Main translator page
│   └── globals.css      # Global styles
├── components/
│   └── Navbar.tsx       # Navigation bar component
├── utils/
│   └── transliterate.ts # Transliteration utilities
└── public/
    └── mkhedruli-logo.png # Logo image
```

## Technologies

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **localStorage** - Client-side storage

## Backend API

The application connects to the Argo translator API hosted at:
`https://argo-translator.onrender.com/chat`

If the backend is configured with provider API keys in its environment, end users do not need to supply their own keys for the default experience.

The client also generates an anonymous `visitor_id` in `localStorage` and sends it with translation requests so backend analytics can group repeat visits without collecting account details.

The manually dispatched `Verify live translation` GitHub workflow checks the public website and a server-key translation. Select `backend_only` to check the deployed backend model default without requesting a provider translation, which is useful before deploying a website model migration.

## License

MIT
