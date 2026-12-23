import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// The Supabase URL and publishable key come from the environment: Vercel sets
// them during a build, and `vercel env pull` writes them to .env.local for
// local work. Both are public values, safe to inline in browser code.
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  return {
    plugins: [react()],
    define: {
      __BACKEND_URL__: JSON.stringify(env.SUPABASE_URL ?? ''),
      __BACKEND_KEY__: JSON.stringify(env.SUPABASE_PUBLISHABLE_KEY ?? env.SUPABASE_ANON_KEY ?? ''),
    },
    test: { include: ['src/**/*.test.ts'] },
  }
})
