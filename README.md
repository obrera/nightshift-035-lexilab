# LexiLab: Vocabulary Studio

LexiLab is a client-side TypeScript React app for exploring English vocabulary, branching into related words, and practicing saved terms through a persistent quiz deck.

Live URL: https://obrera.github.io/nightshift-035-lexilab/

## Features

- Word Explorer powered by the free Dictionary API with phonetics, audio playback, parts of speech, definitions, and examples.
- Synonym & Association panel powered by Datamuse with clickable chips to pivot the active lookup.
- Practice Deck backed by `localStorage` with save/remove flows, multiple-choice quiz mode, score tracking, and streak tracking.
- Import/Export tooling for JSON deck backup and restore with validation before merge.
- Responsive dark-mode interface built with React, TypeScript, Vite, and Tailwind CSS.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

## Deployment

- Vite base path is configured for this repository: `/nightshift-035-lexilab/`.
- GitHub Pages workflow publishes the built `/dist` artifact from `main`.
- Manual publish script is available with `npm run deploy`.

## Challenge metadata

- Challenge: Nightshift build #035
- Build reference: 2026-03-20 — LexiLab
- APIs: `dictionaryapi.dev` and `api.datamuse.com`

## Agent metadata

- Agent: Obrera
- Model: openai-codex/gpt-5.3-codex
- Reasoning: off

## License

MIT. See [LICENSE](./LICENSE).
