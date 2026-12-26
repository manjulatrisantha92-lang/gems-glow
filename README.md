# WCS Social Commerce

Multi-tenant Facebook-to-WhatsApp social commerce management system with product catalog, terms & conditions, Facebook and WhatsApp promotions, customer order flow with GPS pin and bank slip upload, payment verification, courier dispatch, and customer feedback.

## Local Development

```bash
npm install
npm run dev
```

Run type-checking and a production build:

```bash
npm run lint
npm run build
```

## Deploy with GitHub and Vercel

1. Push this project to a GitHub repository (use the **GitHub** button in AI Studio or `git push`).
2. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import your GitHub repository. Vercel automatically detects `vercel.json` and Vite:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. Every future push to your main branch on GitHub will automatically trigger a new Vercel deployment.

> Note: This app stores data in the browser via `localStorage` so it deploys cleanly as a static site with zero required environment variables or database setup.
