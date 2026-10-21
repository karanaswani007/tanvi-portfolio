import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import defaultContent from "../lib/default-content.js";
import { getPortfolioSql } from "../lib/portfolio-database.js";

const cookieName = "portfolio_admin_session";
const sessionDuration = 12 * 60 * 60;

function sign(value, secret) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function hasValidSession(request, secret) {
  const cookieHeader = request.headers.cookie || "";
  const cookie = cookieHeader.split(";").map(value => value.trim())
    .find(value => value.startsWith(`${cookieName}=`));
  const [expiry, signature, extra] = cookie ? cookie.slice(cookieName.length + 1).split(".") : [];
  if (!expiry || !signature || extra || !/^\d+$/.test(expiry) || Number(expiry) <= Date.now() / 1000) {
    return false;
  }
  const expected = Buffer.from(sign(expiry, secret));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function isSameOrigin(request) {
  const origin = request.headers.origin;
  const host = request.headers.host;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function matchesSchema(value, schema, depth = 0) {
  if (depth > 8) return false;
  if (typeof schema === "string") return typeof value === "string" && value.length <= 10000;
  if (Array.isArray(schema)) {
    return Array.isArray(value) && value.length <= 100 &&
      (schema.length === 0 || value.every(item => matchesSchema(item, schema[0], depth + 1)));
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const schemaKeys = Object.keys(schema);
  return Object.keys(value).length === schemaKeys.length &&
    schemaKeys.every(key => Object.hasOwn(value, key) && matchesSchema(value[key], schema[key], depth + 1));
}

function validateContent(content) {
  return matchesSchema(content, defaultContent) &&
    Buffer.byteLength(JSON.stringify(content), "utf8") <= 150000;
}

function getRequestBody(request) {
  if (typeof request.body === "string") {
    if (Buffer.byteLength(request.body, "utf8") > 200000) return { error: "Request is too large." };
    try {
      return { body: JSON.parse(request.body) };
    } catch {
      return { error: "Request body must be valid JSON." };
    }
  }
  if (!request.body || typeof request.body !== "object" || Array.isArray(request.body)) {
    return { error: "Request body must be a JSON object." };
  }
  if (Buffer.byteLength(JSON.stringify(request.body), "utf8") > 200000) {
    return { error: "Request is too large." };
  }
  return { body: request.body };
}

function cookieOptions(request) {
  const isSecure = request.headers["x-forwarded-proto"] === "https" ||
    request.headers["x-forwarded-ssl"] === "on";
  return `HttpOnly; SameSite=Strict; Path=/; ${isSecure ? "Secure; " : ""}`;
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");

  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  const databaseUrl = process.env.DATABASE_URL;
  const invalidConfiguration = [];
  if (!password || password.length < 8) invalidConfiguration.push("ADMIN_PASSWORD (at least 8 characters)");
  if (!secret || secret.length < 32) invalidConfiguration.push("SESSION_SECRET (at least 32 characters)");
  if (!databaseUrl) invalidConfiguration.push("DATABASE_URL (Neon connection string)");
  if (invalidConfiguration.length > 0) {
    return response.status(503).json({
      error: `Admin configuration is incomplete or invalid: ${invalidConfiguration.join(", ")}. Set these in the local .env file or Vercel environment variables.`
    });
  }

  const method = request.method;
  if (!["GET", "POST", "PUT", "DELETE"].includes(method)) {
    response.setHeader("Allow", "GET, POST, PUT, DELETE");
    return response.status(405).json({ error: "Method not allowed." });
  }
  if (method !== "GET" && !isSameOrigin(request)) {
    return response.status(403).json({ error: "Request origin could not be verified." });
  }

  if (method === "POST") {
    const parsed = getRequestBody(request);
    if (parsed.error) return response.status(parsed.error === "Request is too large." ? 413 : 400).json({ error: parsed.error });
    if (typeof parsed.body.password !== "string" || parsed.body.password.length > 1024) {
      return response.status(400).json({ error: "Enter a valid password." });
    }
    const expectedPassword = createHash("sha256").update(password).digest();
    const receivedPassword = createHash("sha256").update(parsed.body.password).digest();
    if (!timingSafeEqual(expectedPassword, receivedPassword)) {
      return response.status(401).json({ error: "Incorrect password." });
    }

    const expiry = String(Math.floor(Date.now() / 1000) + sessionDuration);
    response.setHeader("Set-Cookie", `${cookieName}=${expiry}.${sign(expiry, secret)}; ${cookieOptions(request)}Max-Age=${sessionDuration}`);
    return response.status(200).json({ authenticated: true });
  }

  if (method === "DELETE") {
    response.setHeader("Set-Cookie", `${cookieName}=; ${cookieOptions(request)}Max-Age=0`);
    return response.status(200).json({ authenticated: false });
  }

  if (!hasValidSession(request, secret)) {
    return response.status(401).json({ error: "Please log in to continue." });
  }

  try {
    const sql = await getPortfolioSql();
    if (method === "GET") {
      const [row] = await sql`
        SELECT content, updated_at FROM portfolio_content WHERE id = 1
      `;
      if (!row) throw new Error("The portfolio content row is missing.");
      return response.status(200).json({ content: row.content, updatedAt: row.updated_at });
    }

    const parsed = getRequestBody(request);
    if (parsed.error) return response.status(parsed.error === "Request is too large." ? 413 : 400).json({ error: parsed.error });
    if (!validateContent(parsed.body.content)) {
      return response.status(400).json({
        error: "Content does not match the expected structure, contains unsupported values, or is too large."
      });
    }

    const [row] = await sql`
      UPDATE portfolio_content
      SET content = ${JSON.stringify(parsed.body.content)}::jsonb, updated_at = now()
      WHERE id = 1
      RETURNING updated_at
    `;
    if (!row) throw new Error("The portfolio content could not be saved.");
    return response.status(200).json({ saved: true, updatedAt: row.updated_at });
  } catch (error) {
    console.error("Admin content operation failed:", error);
    return response.status(500).json({
      error: "The database request failed. Check the Vercel function logs and database connection."
    });
  }
}
