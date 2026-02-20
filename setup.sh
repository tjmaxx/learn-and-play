#!/usr/bin/env bash
set -euo pipefail

echo "=== Kids Learn & Play - Setup ==="

# 1. Ensure PostgreSQL is running
echo "Checking PostgreSQL..."
if ! pg_isready -q 2>/dev/null; then
  echo "Starting PostgreSQL..."
  brew services start postgresql@16 || brew services start postgresql
  sleep 2
fi

# 2. Create database
echo "Creating database..."
psql postgres -c "DROP DATABASE IF EXISTS kids_learn_play;" 2>/dev/null || true
psql postgres -c "CREATE DATABASE kids_learn_play;"

# 3. Apply schema
echo "Applying schema..."
psql kids_learn_play -f database/schema.sql

# 4. Seed questions
echo "Seeding questions (1000+)..."
node database/seed.js

echo ""
echo "=== Setup complete! ==="
echo ""
echo "To start the app, run:"
echo "  npm run dev"
echo ""
echo "Then open: http://localhost:5173"
