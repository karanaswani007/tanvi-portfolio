import defaultContent from "../lib/default-content.js";
import { getPortfolioSql } from "../lib/portfolio-database.js";

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");

  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  if (!process.env.DATABASE_URL) {
    return response.status(200).json({ content: defaultContent, source: "defaults" });
  }

  try {
    const sql = await getPortfolioSql();
    const [row] = await sql`
      SELECT content FROM portfolio_content WHERE id = 1
    `;
    if (!row?.content) {
      throw new Error("Portfolio content could not be loaded from the database.");
    }
    return response.status(200).json({ content: row.content, source: "database" });
  } catch (error) {
    console.error("Unable to load portfolio content:", error);
    return response.status(500).json({ error: "Portfolio content is temporarily unavailable." });
  }
}
