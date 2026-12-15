# SEO validation — isolated branch only

No merge, Vercel deployment, database writes, secrets or paid services.
The public GitHub repository uses a branch-only workflow on a standard runner.
The existing npm lockfile is stale: jsPDF 4.0.0 vs declared ^4.2.1, two Lovable dev plugins absent. The validation workflow tries npm ci and, on failure, resolves the declared manifest in an ephemeral checkout. It never pushes the lockfile or deploys. Review the resolved lockfile and audit before accepting it.
Supabase: tracked migrations permit public reads of the downloads bucket, and restrict writes in the shown policy to service_role. Live RLS, other policies and bucket inventory require authenticated read-only inspection; do not infer safety from the anon key. Never store personal data in a public download bucket.
Prerender: current Vite/React BrowserRouter and lazy routes render client-side. Evaluate build-time HTML snapshots on the insurance comparison and security guide first, with trackers blocked, same canonical and visible content as SPA, correct 404 and assets. Do not rewrite all 349 routes before pilot passes. Verify raw HTML without JavaScript and hydrated navigation. No promise of indexing.
