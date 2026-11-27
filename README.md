# Wayfare Ledger — Trip Budget Planner

A bilingual (Sinhala & English) trip budget planner for **Family Trips** and **Office Trips**, featuring unit-price and common lump-sum expense entry, granular meal/bite sub-categories, per-person split calculations, and formatted sharing via WhatsApp, Email, CSV, and Print/PDF.

## Deploy to Netlify via GitHub

1. **Push this project to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Wayfare Ledger trip budget planner"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```

2. **Connect to Netlify**
   - Log in to [Netlify](https://app.netlify.com) and click **Add new site** → **Import an existing project**.
   - Select **Deploy with GitHub** and pick your repository.
   - Netlify will automatically read `netlify.toml`:
     - **Build command**: `npm run build`
     - **Publish directory**: `dist`
     - **Node version**: `22`
   - Click **Deploy site**.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
