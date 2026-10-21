import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { getPortfolioSql } from "../lib/portfolio-database.js";

const maxImageBytes = 3 * 1024 * 1024;
const imageTypes = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"]
]);

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "4.5mb"
    }
  }
};

function sign(value, secret) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function hasValidSession(request, secret) {
  const cookieHeader = request.headers.cookie || "";
  const cookie = cookieHeader.split(";").map(value => value.trim())
    .find(value => value.startsWith("portfolio_admin_session="));
  const [expiry, signature, extra] = cookie
    ? cookie.slice("portfolio_admin_session=".length).split(".")
    : [];
  if (!expiry || !signature || extra || !/^\d+$/.test(expiry) || Number(expiry) <= Date.now() / 1000) {
    return false;
  }
  const expected = Buffer.from(sign(expiry, secret));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function isSameOrigin(request) {
  if (!request.headers.origin || !request.headers.host) return false;
  try {
    return new URL(request.headers.origin).host === request.headers.host;
  } catch {
    return false;
  }
}

function decodeImage(data) {
  if (typeof data !== "string" || !/^[A-Za-z0-9+/]*={0,2}$/.test(data) || data.length % 4 !== 0) {
    return null;
  }
  const buffer = Buffer.from(data, "base64");
  if (!buffer.length || buffer.length > maxImageBytes || buffer.toString("base64") !== data) {
    return null;
  }
  return buffer;
}

function matchesImageSignature(buffer, contentType) {
  if (contentType === "image/jpeg") {
    return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer.at(-2) === 0xff && buffer.at(-1) === 0xd9;
  }
  if (contentType === "image/png") {
    return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (contentType === "image/webp") {
    return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32 || !process.env.ADMIN_PASSWORD || !process.env.DATABASE_URL) {
    return response.status(503).json({ error: "Admin image upload is not configured." });
  }
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }
  if (!isSameOrigin(request)) {
    return response.status(403).json({ error: "Request origin could not be verified." });
  }
  if (!hasValidSession(request, secret)) {
    return response.status(401).json({ error: "Please log in to upload images." });
  }

  const { contentType, data } = request.body || {};
  const imageBuffer = decodeImage(data);
  if (!imageTypes.has(contentType) || !imageBuffer || !matchesImageSignature(imageBuffer, contentType)) {
    return response.status(400).json({ error: "Choose a valid JPG, PNG, or WebP image up to 3 MB." });
  }

  try {
    const sql = await getPortfolioSql();
    const imageId = randomUUID();
    await sql`
      INSERT INTO portfolio_images (id, content_type, image_data)
      VALUES (${imageId}::uuid, ${contentType}, decode(${imageBuffer.toString("base64")}, 'base64'))
    `;
    return response.status(200).json({ url: `/api/image?id=${imageId}`, storage: "neon" });
  } catch (error) {
    console.error("Image upload failed:", error);
    return response.status(500).json({ error: "Image could not be saved to Neon. Check the server logs and database connection." });
  }
}
