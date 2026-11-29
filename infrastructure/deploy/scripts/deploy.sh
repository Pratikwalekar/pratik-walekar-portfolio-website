#!/usr/bin/env bash
set -e

echo "Pulling latest code from main..."
git pull origin main

echo "Installing workspace dependencies..."
pnpm install --frozen-lockfile

echo "Running migrations..."
pnpm db:migrate

echo "Building applications with Turbo..."
pnpm build

echo "Reloading PM2 processes zero-downtime..."
pm2 reload infrastructure/deploy/vps/ecosystem.config.js

echo "Deployment finished successfully!"
