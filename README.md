# Accolade Ventures · Visitor Feedback App (Sri Lanka Expo 2027)
Independent app: React + Vite + Firebase (Firestore + Authentication). Not part of the Digital Invitation.
- Visitor form: your site link  ·  Staff dashboard: `…/#admin`

## A. Firebase (do this first, about 10 minutes)
1. console.firebase.google.com → **Add project** (e.g. `accolade-feedback`).
2. **Build → Firestore Database → Create** (production mode).
3. **Build → Authentication → Get started → Email/Password → Enable.** Then **Users → Add user** (your admin email + strong password).
4. Open `firestore.rules`, replace `CHANGE-ME@accoladeventures.com` with that admin email. In the Firebase console → Firestore → **Rules**, paste the whole file → **Publish**. (Or use the Firebase CLI: `firebase deploy --only firestore:rules`.)
5. **Project settings → Your apps → Web (`</>`)** → register app → copy the config values (apiKey, authDomain, projectId, appId, messagingSenderId).
   These web config values are not passwords; your **security rules** protect the data.

## B. Publish free on GitHub Pages
1. Create a new GitHub repository (e.g. `accolade-feedback`). Upload **everything in this folder**, including the hidden `.github` folder.
   Easiest: use **GitHub Desktop** or `git push`. (If you drag-and-drop on the website and `.github/workflows/deploy.yml` is missing, use *Add file → Create new file*, type `.github/workflows/deploy.yml` as the name and paste the file's contents.)
2. Repo **Settings → Secrets and variables → Actions → New repository secret.** Add:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID`
   (optional: `VITE_APPCHECK_SITE_KEY`).
3. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions.**
4. Go to the **Actions** tab → the "Deploy" run (or re-run it). When green, your link is
   `https://<your-username>.github.io/<repo-name>/`
5. Firebase console → **Authentication → Settings → Authorized domains → Add** `<your-username>.github.io`.
6. Staff dashboard: `https://<your-username>.github.io/<repo-name>/#admin`

If the Actions run says "Add the Firebase secrets first", step B2 is missing: that check stops a demo-mode site going live by mistake.
Other hosts (Firebase Hosting, Netlify, Vercel) also work: build command `npm run build`, output folder `dist`, same environment variables.

## Try it on your computer
`npm install` → `npm run dev`. With no `.env` the app runs in **DEMO MODE** (data stays in your browser, dashboard opens with no login). Copy `.env.example` to `.env` and fill it to use the real database. Never commit `.env`.

## Background video and logo
`public/bg-4k.mp4` (large screens), `public/bg-1080.mp4` (phones/laptops), `public/bg-poster.jpg` (loading image). The supplied clip carries an iStock watermark: replace these three files with the **licensed** version before the event. Logo: `public/accolade-logo.png`, favicon: `public/favicon.png`.

## Protection built in
Client + Firestore-rule validation · honeypot, 4-second minimum fill time and 60-second cooldown · one document ID per visitor email + company + category + day, which the rules refuse to overwrite · public can only **create**; only the allow-listed admin can read/delete · login attempt limiter · no credentials in code.

## Test checklist
Submit form (success animation) · submit same details again (rejected) · blank/bad email (messages) · sign in at `#admin` · search, filters, detail view · delete · CSV/Excel export · open on a phone.

## Link preview picture (WhatsApp / social)
In `index.html`, replace `YOUR-LINK` in the `og:image` line with your live address, e.g. `your-username.github.io/accolade-feedback`.
