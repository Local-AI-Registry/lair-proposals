# proposals

Local AI Registry client proposals, one folder per client, served at localairegistry.com/proposals/<name> via a Next.js rewrite to GitHub Pages.

## Publishing (Bridgette and the team)

Put each page in its own folder: `clientname/index.html` (lowercase, dashes). Propose it as a pull request (GitHub does this automatically when you add a file without write access). The "Publish client proposals" workflow merges it on its own when the PR only touches files inside client folders, then publishes the site. It comments the live link, proposals.localairegistry.com/clientname/. Root files and `.github` stay for Steve to review.
