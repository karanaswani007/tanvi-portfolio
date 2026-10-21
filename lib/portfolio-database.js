import { neon } from "@neondatabase/serverless";
import defaultContent from "./default-content.js";

export async function getPortfolioSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const sql = neon(databaseUrl);
  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_content (
      id smallint PRIMARY KEY CHECK (id = 1),
      content jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_images (
      id uuid PRIMARY KEY,
      content_type text NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
      image_data bytea NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`
    INSERT INTO portfolio_content (id, content)
    VALUES (1, ${JSON.stringify(defaultContent)}::jsonb)
    ON CONFLICT (id) DO NOTHING
  `;
  return sql;
}
