#!/bin/sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

PORT="${PORT:-3300}"
HOST="${HOST:-127.0.0.1}"
APP_URL="http://$HOST:$PORT"

export NODE_ENV=production
export PORT
export HOSTNAME="$HOST"
export DATABASE_URL="${DATABASE_URL:-file:../data/dev.db}"
export UPLOAD_DIR="${UPLOAD_DIR:-./uploads}"

mkdir -p data uploads

echo "Family Health OS local launcher"
echo "Project: $ROOT_DIR"
echo "URL:     $APP_URL"
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js was not found. Install Node.js 22 or newer, then run this again."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Dependencies are missing. Installing once..."
  npm install
fi

echo "Preparing local database..."
npx prisma generate >/dev/null
npx prisma migrate deploy

if [ ! -f .next/BUILD_ID ]; then
  echo ""
  echo "Production build was not found. Building once..."
  npm run build
fi

if command -v lsof >/dev/null 2>&1; then
  if lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
    echo ""
    echo "Port $PORT is already in use."
    echo "If Family Health OS is already running, open $APP_URL."
    echo "Otherwise close the other local service and run this launcher again."
    exit 1
  fi
fi

echo ""
echo "Starting Family Health OS in production mode..."
echo "Open: $APP_URL"
echo "Close this terminal window to stop the app."
echo ""

if command -v open >/dev/null 2>&1; then
  (sleep 2 && open "$APP_URL") >/dev/null 2>&1 &
fi

exec npx next start -H "$HOST" -p "$PORT"
