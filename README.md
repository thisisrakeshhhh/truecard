# truecard

## Build from a fresh clone

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/thisisrakeshhhh/truecard.git
   cd truecard
   npm ci
   ```

2. Copy `.env.example` to `.env.production` and fill in your real values (`NEXT_PUBLIC_SITE_URL` and `CONTACT_EMAIL` are required by `npm run build`):

   ```bash
   cp .env.example .env.production
   ```

3. Run tests and build the static export (`out/`):

   ```bash
   npm test
   npm run build
   ```

4. Before running `npx wrangler deploy`, set `DEPLOY_TARGET=production` in `.env.production` (and ensure `NEXT_PUBLIC_SITE_URL` and `CONTACT_EMAIL` use your real domain/email, not `example`, `yourdomain`, `localhost`, or `changeme`), then run `npm run build` again.
