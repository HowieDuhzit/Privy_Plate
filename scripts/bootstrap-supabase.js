import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import pg from "pg"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const connectionString = process.env.SUPABASE_DB_URL

if (!connectionString) {
  console.error("Missing SUPABASE_DB_URL. Get it from Supabase project settings (Connection string).")
  process.exit(1)
}

const sqlPath = path.join(__dirname, "..", "supabase", "setup.sql")
const sql = fs.readFileSync(sqlPath, "utf8")

async function main() {
  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })

  try {
    await client.connect()
    console.log("Connected to Supabase Postgres. Applying schema...")
    await client.query(sql)
    console.log("Schema applied successfully.")
  } catch (error) {
    console.error("Failed to apply schema:", error.message)
    process.exit(1)
  } finally {
    await client.end()
  }
}

main()

