# lair-proposals

Client proposals live in their own folders (see README.md).

Working on the Sales Ops platform (salesops.localairegistry.com: rep hub, team console, Marcus Hale, the Supabase backend)? Read `salesops-src/CLAUDE.md` first. It says where everything lives and how to build, deploy and test safely.

## This repo is public
Anyone can read every file here and its whole git history. Never put here: internal or team-only pages, staff details,
raw client data, anything marked confidential, signatures or secrets (they go in the private `Local-AI-Registry/lair-internal`
repo, or behind the Supabase backend). A page that needs a password must be encrypted:
`LOCK_PASSWORD='...' python3 _tools/lock.py <folder>/index.html` (a gate with the password written in the page protects
nothing). Never commit the password, and don't use the business's own name as one.
