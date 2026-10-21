import { getPortfolioSql } from "../lib/portfolio-database.js";

const imageIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(request, response) {
  response.setHeader("X-Content-Type-Options", "nosniff");

  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const url = new URL(request.url || "/api/image", `http://${request.headers.host || "localhost"}`);
  const imageId = url.searchParams.get("id");
  if (!imageIdPattern.test(imageId || "")) {
    return response.status(400).json({ error: "A valid image ID is required." });
  }

  try {
    const sql = await getPortfolioSql();
    const [image] = await sql`
      SELECT content_type, encode(image_data, 'base64') AS data
      FROM portfolio_images
      WHERE id = ${imageId}::uuid
    `;
    if (!image) return response.status(404).json({ error: "Image not found." });

    response.setHeader("Content-Type", image.content_type);
    response.setHeader("Content-Length", Buffer.byteLength(image.data, "base64"));
    response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    response.status(200);
    return response.end(Buffer.from(image.data, "base64"));
  } catch (error) {
    console.error("Unable to load portfolio image:", error);
    return response.status(500).json({ error: "Image is temporarily unavailable." });
  }
}
