# Security Policy

Family Health OS handles sensitive health records when used with real data. Please report security issues carefully and avoid sharing private medical information in public channels.

## Supported Versions

The `main` branch is the only supported development line until the project publishes tagged releases.

## Reporting a Vulnerability

Please do not open a public issue with exploit details, API keys, personal health data, screenshots of private records, or uploaded medical files.

After the GitHub repository is created, use GitHub private vulnerability reporting if enabled. If private reporting is not available yet, open a minimal public issue that says a security report is available, without including sensitive details.

## Sensitive Data

The project intentionally ignores:

- `.env` and local environment files
- SQLite databases under `data/`
- Uploaded files under `uploads/`
- Build output and dependency folders

If you discover sensitive data committed to a public repository, rotate any exposed credentials and remove the data from Git history before continuing public development.
