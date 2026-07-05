# Contributing

Thanks for your interest in Family Health OS.

## Development Setup

```bash
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open http://localhost:3300.

## Before Opening a Pull Request

Please run:

```bash
npm run typecheck
npm run build
```

If you change the Prisma schema, include the migration and mention any data impact in the pull request.

## Privacy Rules

Do not commit or attach:

- API keys or `.env` files
- SQLite databases from `data/`
- Uploaded files from `uploads/`
- Personal health records, screenshots, reports, insurance documents, or identifiers

Use synthetic examples for demos, tests, and bug reports.

## Pull Request Guidelines

- Keep changes focused.
- Describe what changed and why.
- Include screenshots for UI changes when helpful.
- Call out privacy, migration, or AI-provider behavior changes explicitly.

## Medical Disclaimer

Family Health OS is personal record-keeping software. Contributions should not present the project as medical advice, clinical decision support, or a medical device.
