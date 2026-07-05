# Family Health OS

Family Health OS is a local-first family health dashboard for long-term records, trends, reports, vaccinations, medications, insurance claims, and AI-assisted summaries.

It is designed for families who want to keep health information on their own machine instead of spreading it across notebooks, chat histories, and cloud drives.

## Features

- Family member profiles and health timelines
- Visits, exams, reports, vaccinations, medications, and reminders
- Insurance and claim tracking
- Local file uploads for reports and supporting documents
- AI summary page with configurable provider settings
- Local SQLite storage through Prisma
- Docker and macOS local launcher support

## Privacy Model

Family Health OS stores data locally by default.

- The default database is a local SQLite file under `data/`.
- Uploaded files are stored under `uploads/`.
- `.env`, local databases, and uploaded files are intentionally ignored by Git.
- AI features may send selected content to the configured AI provider. Review your provider settings before using AI summaries with sensitive health information.

This project is not medical advice, a medical device, or a substitute for professional care.

## Requirements

- Node.js 22 or newer
- npm
- Docker, optional

## Local Development

```bash
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open http://localhost:3300.

## Environment Variables

Copy `.env.example` to `.env` and adjust values as needed.

```env
DATABASE_URL="file:../data/dev.db"
AI_PROVIDER="deepseek"
DEEPSEEK_API_KEY=""
DEEPSEEK_MODEL="deepseek-v4-pro"
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4.1-mini"
OPENAI_BASE_URL=""
OPENAI_API_STYLE="responses"
```

`AI_PROVIDER` supports:

- `deepseek`: use DeepSeek first, then fall back to the OpenAI-compatible settings when configured.
- `openai`: use only the OpenAI-compatible settings.

## Local Daily Use

For normal personal use, run the production launcher instead of the development server:

```bash
npm run local
```

On macOS, you can also double-click:

```text
Start Family Health OS.command
```

The launcher keeps data in the existing local SQLite database at `data/dev.db`, keeps uploads in `uploads/`, binds only to `127.0.0.1:3300`, and opens http://127.0.0.1:3300. Close the terminal window to stop the app.

If you changed code and want to refresh the production build:

```bash
npm run local:build
```

## Docker

```bash
docker compose up --build
```

The compose file binds the app to `127.0.0.1:3300` by default and mounts local `data/` and `uploads/` directories.

## Scripts

```bash
npm run dev              # Start the development server on port 3300
npm run build            # Build the production app
npm run start            # Start the production server on port 3300
npm run local            # Run the local production launcher
npm run typecheck        # Run TypeScript checks
npm run db:seed          # Seed local development data
npm run prisma:migrate   # Create or apply Prisma migrations
```

## Open Source Safety Checklist

Before pushing a public repository, confirm that these files are not staged:

- `.env`
- `data/*.db`
- `uploads/**`, except `.gitkeep` placeholders
- `.next/`
- `node_modules/`
- `.DS_Store`
- `tsconfig.tsbuildinfo`

## Contributing

Issues and pull requests are welcome. Please avoid including personal health data, API keys, private screenshots, or uploaded medical files in public issues, commits, or test fixtures.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution workflow.

## License

MIT. See [LICENSE](LICENSE).
