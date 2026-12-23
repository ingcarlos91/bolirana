// Applies pending SQL files from migrations/ in name order, each in its own
// transaction, and records them so they run only once.
// Usage: vercel env run -- node scripts/migrate.mjs
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import pg from 'pg'

const url = process.env.POSTGRES_URL_NON_POOLING
if (!url) {
  console.error('POSTGRES_URL_NON_POOLING is not set. Run through `vercel env run -- node scripts/migrate.mjs`.')
  process.exit(1)
}

const dir = path.join(import.meta.dirname, '..', 'migrations')
// sslmode in the URL would override the ssl option below, so drop it.
const connectionString = url.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, '')
const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } })
await client.connect()

try {
  await client.query('create schema if not exists app_private')
  await client.query(
    'create table if not exists app_private.schema_migrations (name text primary key, applied_at timestamptz not null default now())',
  )
  const applied = new Set((await client.query('select name from app_private.schema_migrations')).rows.map((r) => r.name))
  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`skip    ${file}`)
      continue
    }
    const sql = await readFile(path.join(dir, file), 'utf8')
    await client.query('begin')
    try {
      await client.query(sql)
      await client.query('insert into app_private.schema_migrations (name) values ($1)', [file])
      await client.query('commit')
      console.log(`applied ${file}`)
    } catch (error) {
      await client.query('rollback')
      console.error(`failed  ${file}: ${error.message}`)
      process.exitCode = 1
      break
    }
  }
} finally {
  await client.end()
}
