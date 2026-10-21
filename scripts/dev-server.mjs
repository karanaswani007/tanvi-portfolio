import { createServer } from "node:http";
import { existsSync, readFileSync, createReadStream } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import adminHandler from "../api/admin.js";
import contentHandler from "../api/content.js";
import uploadHandler from "../api/upload.js";
import imageHandler from "../api/image.js";

const projectRoot = resolve(fileURLToPath(new URL("../", import.meta.url)));
if (existsSync(resolve(projectRoot, ".env"))) {
  process.loadEnvFile(resolve(projectRoot, ".env"));
}
const port = Number(process.env.PORT || 3000);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp"
};
const publicFiles = new Set(["index.html", "admin.html", "certification.html"]);
const publicDirectories = new Set(["assets", "css", "js", "pages"]);

function sendJson(response, statusCode, body, headers) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8", ...headers });
  response.end(JSON.stringify(body));
}

function createApiResponse(response) {
  return {
    setHeader(name, value) {
      response.setHeader(name, value);
      return this;
    },
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      response.writeHead(this.statusCode || 200, {
        "Content-Type": "application/json; charset=utf-8"
      });
      response.end(JSON.stringify(body));
      return this;
    },
    end(body) {
      response.statusCode = this.statusCode || 200;
      response.end(body);
      return this;
    }
  };
}

async function parseBody(request, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) {
      const error = new Error("Request is too large.");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.statusCode = 400;
    throw error;
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
  if (url.pathname === "/api/content" || url.pathname === "/api/admin" || url.pathname === "/api/upload" || url.pathname === "/api/image") {
    try {
      if (request.method !== "GET" && request.method !== "HEAD") {
        request.body = await parseBody(request, url.pathname === "/api/upload" ? 4.5 * 1024 * 1024 : 200000);
      } else {
        request.body = {};
      }
      const endpoint = url.pathname === "/api/content"
        ? contentHandler
        : url.pathname === "/api/upload"
          ? uploadHandler
          : url.pathname === "/api/image"
            ? imageHandler
            : adminHandler;
      await endpoint(request, createApiResponse(response));
    } catch (error) {
      console.error("Local API request failed:", error);
      sendJson(response, error.statusCode || 500, { error: error.statusCode ? error.message : "Unexpected local API error." });
    }
    return;
  }

  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400);
    response.end("Bad request");
    return;
  }
  if (pathname === "/") pathname = "/index.html";
  if (pathname === "/admin") pathname = "/admin.html";

  const relativePath = pathname.replace(/^\/+/, "");
  const topLevelFile = relativePath.split(/[\\/]/)[0];
  if (!publicFiles.has(relativePath) && !publicDirectories.has(topLevelFile)) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  const filePath = resolve(projectRoot, relativePath);
  if (!filePath.startsWith(`${projectRoot}${sep}`)) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  const contentType = contentTypes[extname(filePath).toLowerCase()];
  if (!contentType) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  response.writeHead(200, {
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin"
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(filePath).on("error", error => {
    console.error("Unable to read public file:", error);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }).pipe(response);
});

server.listen(port, () => {
  console.log(`Portfolio is running at http://localhost:${port}`);
});
