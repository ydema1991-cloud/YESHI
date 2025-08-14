# Yeshi's Fruit Craft — Setup & Deploy

## 1) Local Dev
```bash
npm install
cp .env.example .env.local   # add your VITE_STRIPE_PUBLISHABLE_KEY
npm run dev
```

## 2) Stripe Setup
- Create a Stripe account: https://dashboard.stripe.com/register
- Get your **Publishable key** and add to `.env.local` as `VITE_STRIPE_PUBLISHABLE_KEY`.
- In Netlify Dashboard > Site settings > Environment variables, add:
  - `STRIPE_SECRET_KEY` = your secret key (starts with `sk_test_...` or `sk_live_...`)
  - `SITE_URL` = your deployed site URL (e.g., https://yeshi-fruit.netlify.app)

## 3) Deploy on Netlify (Recommended)
- Push this folder to a GitHub repo.
- In Netlify, "Add new site" → "Import from Git".
- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`
- Add environment variables as above.
- After deploy, the checkout will work at `/.netlify/functions/create-checkout-session`.

## 4) Hosting on GitHub Pages (Frontend) + Netlify (Functions)
- You can host the static site on GitHub Pages and only use Netlify for the function.
- In that case, set `VITE_CHECKOUT_ENDPOINT` in `.env.local` to your Netlify function URL, e.g.:
  `VITE_CHECKOUT_ENDPOINT=https://your-netlify-site.netlify.app/.netlify/functions/create-checkout-session`

## 5) Test Payments
- Use Stripe test cards (e.g., 4242 4242 4242 4242) in test mode.

## 6) Update Products/Prices
- Edit `src/App.jsx` product list. Prices are in AUD.
