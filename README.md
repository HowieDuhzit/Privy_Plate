# Privy Plate (React + Tailwind + shadcn + Supabase + Three.js)

MVP boilerplate for web apps with Privy auth, Supabase data, shadcn/ui, Tailwind, and a minimal Three.js canvas.

## Quickstart

1) Install deps  
```bash
npm install
```

2) Configure env (copy `env.example` to `.env.local` or `.env`)  
```
VITE_PRIVY_APP_ID=your-privy-app-id
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=public-anon-key
VITE_SUPABASE_SERVICE_ROLE_KEY=service-role-key (server-side only; not used in the SPA)
```

3) Supabase tables (auto)  
- Preferred: run the SQL in `supabase/setup.sql` via Supabase SQL editor, or with the Supabase CLI:  
  ```bash
  supabase db execute --file supabase/setup.sql
  ```
- This creates `profiles` and `notes` tables with open RLS policies for the MVP. Tighten policies for production.
- Alternative (direct DB connection):  
  ```bash
  SUPABASE_DB_URL="postgresql://<user>:<password>@db.<proj>.supabase.co:5432/postgres" npm run db:setup
  ``` 
  Get the connection string from Supabase project settings. This uses the `pg` client to run the same SQL against your DB.

4) Run dev server  
```bash
npm run dev
```

## What’s wired
- Privy provider in `src/lib/privy.tsx` wraps the app (email, SMS, wallet, embedded wallets).  
- Supabase client in `src/lib/supabase.ts` (anon key) plus helpers in `src/lib/db.ts`.  
- Privy → Supabase profile sync in `src/hooks/use-user-sync.tsx` / `src/lib/user-sync.ts`.  
- UI shell with shadcn components in `src/App.tsx` and base tokens in `tailwind.config.js`.  
- Three.js canvas demo at `src/components/scene-canvas.tsx` (rotating cube using Euler rotations).

## Scripts
- `npm run dev` — start Vite dev server
- `npm run build` — type-check + build
- `npm run preview` — preview the build
- `npm run lint` — ESLint
- `npm run format` — Prettier

## Notes
- Keep the Supabase service role key out of the browser; use it only in server routes or edge functions.  
- The notes demo expects relaxed RLS or a policy that allows the signed-in anon token to insert/select.  
- shadcn primitives live under `src/components/ui/`. Extend as you add more surfaces.  
- Update the Three.js scene to match your needs; default camera uses Euler rotations with the project’s axis conventions.
