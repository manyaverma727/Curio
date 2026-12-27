# Curio

Curio is a mobile-first daily puzzle sprint for quant, logic, and game theory. The app is built with React, TypeScript, Vite, and Tailwind CSS. It runs in local demo mode until Supabase environment variables are configured.

## Start locally

1. Install Node.js 20.19+ or 22.12+.
2. Run npm install.
3. Copy .env.example to .env.local.
4. Add your Supabase project URL and anon key to .env.local. Leave the values empty to use demo mode.
5. Run npm run dev.

Run npm run build to create the production bundle in dist/.

## Supabase setup

1. Create a Supabase project.
2. Open SQL Editor in the Supabase dashboard and run supabase/migrations/202612270001_curio_schema.sql.
3. In Authentication → Providers, enable Google and configure the Google OAuth client credentials.
4. In Authentication → URL Configuration, add your local and production app URLs to the allowed redirect URLs.
5. Copy the project URL and anon key from Project Settings → API into .env.local. Never put a service role key in the browser.

Puzzle submissions are displayed as ordinary text by React, so submitted markup is not interpreted as HTML. The migration enables RLS and exposes a leaderboard view with only public ranking fields.

## Deploy to Vercel

1. Push the project to a Git provider and import that repository at https://vercel.com/new.
2. Keep the detected framework as Vite and the build command as npm run build.
3. Set the output directory to dist.
4. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY under Settings → Environment Variables for Preview and Production. The anon key is designed for browser use; do not add a service role key.
5. Deploy. Add the deployed URL to Supabase Authentication → URL Configuration → Redirect URLs, then redeploy if you changed environment variables.
6. Verify the homepage, a guest sprint, and the Google or email sign-in flow.

Without the two Supabase values, Curio automatically uses its local demo profile and sample leaderboard.
