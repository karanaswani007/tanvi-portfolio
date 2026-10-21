import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { put } from "@vercel/blob";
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

  const { fileName, contentType, data } = request.body || {};
  const extension = imageTypes.get(contentType);
  const imageBuffer = decodeImage(data);
  if (!extension || !imageBuffer || !matchesImageSignature(imageBuffer, contentType)) {
    return response.status(400).json({ error: "Choose a valid JPG, PNG, or WebP image up to 3 MB." });
  }

  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      await getPortfolioSql();
      const safeBaseName = typeof fileName === "string"
        ? fileName.normalize("NFKD").replace(/[^a-zA-Z0-9_-]/g, "-").replace(/-+/g, "-").slice(0, 60)
        : "portfolio-image";
      const blob = await put(`portfolio/${randomUUID()}-${safeBaseName || "image"}${extension}`, imageBuffer, {
        access: "public",
        addRandomSuffix: false,
        contentType,
        token: process.env.BLOB_READ_WRITE_TOKEN
      });
      return response.status(200).json({ url: blob.url, storage: "vercel-blob" });
    }

    if (process.env.VERCEL) {
      return response.status(503).json({
        error: "Vercel Blob is not configured. Add BLOB_READ_WRITE_TOKEN to Vercel environment variables to upload images."
      });
    }

    const projectRoot = fileURLToPath(new URL("../", import.meta.url));
    const uploadDirectory = resolve(projectRoot, "assets", "uploads");
    await mkdir(uploadDirectory, { recursive: true });
    const safeBaseName = typeof fileName === "string"
      ? fileName.normalize("NFKD").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-").replace(/-+/g, "-").slice(0, 60)
      : "portfolio-image";
    const savedName = `${Date.now()}-${randomUUID()}-${safeBaseName || "image"}${extension}`;
    await writeFile(resolve(uploadDirectory, savedName), imageBuffer, { flag: "wx" });
    return response.status(200).json({ url: `/assets/uploads/${savedName}`, storage: "local" });
  } catch (error) {
    console.error("Image upload failed:", error);
    return response.status(500).json({ error: "Image upload failed. Check the server logs and storage configuration." });
  }
}
