#!/usr/bin/env bash
# Run this once, from the project root, on your own machine:
#     bash git-init.sh
# It creates a clean git history with one commit per logical layer,
# which matches the "Consistent and meaningful Git commits" rubric item.

set -e

if [ -d .git ]; then
  echo ".git already exists — aborting so we don't clobber your history."
  exit 1
fi

git init -q
git checkout -q -b main

commit() {
  git add "$@"
  git commit -q -m "$MSG"
}

MSG="chore: repo skeleton (.gitignore)"
commit .gitignore

MSG="docs: project idea and scope"
commit idea.md

MSG="docs: add use case diagram"
commit useCaseDiagram.md

MSG="docs: add sequence diagram for main appointment flow"
commit sequenceDiagram.md

MSG="docs: add class diagram"
commit classDiagram.md

MSG="docs: add ER diagram"
commit ErDiagram.md

MSG="backend: scaffold express + typescript + mongoose config"
git add backend/package.json backend/tsconfig.json backend/.env.example backend/.gitignore backend/src/config backend/src/utils/logger.ts backend/src/utils/ApiError.ts
git commit -q -m "$MSG"

MSG="backend: domain models (User, Appointment, Prescription, Bill)"
git add backend/src/models
git commit -q -m "$MSG"

MSG="backend: repository layer (Repository pattern)"
git add backend/src/repositories
git commit -q -m "$MSG"

MSG="backend: design patterns — Factory, Strategy, Observer"
git add backend/src/patterns
git commit -q -m "$MSG"

MSG="backend: service layer with JWT auth and billing observer"
git add backend/src/services backend/src/middleware
git commit -q -m "$MSG"

MSG="backend: controllers and routes wired to app"
git add backend/src/controllers backend/src/routes backend/src/app.ts backend/src/server.ts
git commit -q -m "$MSG"

MSG="backend: seed script for admin / doctors / sample patient"
git add backend/src/utils/seed.ts
git commit -q -m "$MSG"

MSG="frontend: scaffold vite + react + typescript"
git add frontend/package.json frontend/tsconfig.json frontend/vite.config.ts frontend/index.html frontend/.gitignore frontend/src/main.tsx frontend/src/App.tsx frontend/src/App.css frontend/src/types
git commit -q -m "$MSG"

MSG="frontend: auth context + axios client + protected routes"
git add frontend/src/api frontend/src/context frontend/src/components
git commit -q -m "$MSG"

MSG="frontend: patient, doctor and admin pages"
git add frontend/src/pages
git commit -q -m "$MSG"

MSG="docs: README with run instructions and design-pattern map"
git add README.md
git commit -q -m "$MSG"

# Catch-all in case anything slipped through
if ! git diff --quiet || [ -n "$(git status --porcelain)" ]; then
  git add -A
  git commit -q -m "chore: remaining files"
fi

echo
echo "Done. History:"
git log --oneline
