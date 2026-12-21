#!/usr/bin/env node
import { createServer } from "node:http";
import { exec } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";

const PORT = 8888;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = ["user-read-recently-played", "user-read-currently-playing"];

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return {};

  const env = {};
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

const env = { ...loadEnvFile(), ...process.env };
const clientId = env.SPOTIFY_CLIENT_ID;
const clientSecret = env.SPOTIFY_CLIENT_SECRET;

if (!clientId || !clientSecret) {
  console.error(
    "Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET.\n" +
      "Add them to .env.local (or export them) and run the script again."
  );
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const authorizeUrl = new URL("https://accounts.spotify.com/authorize");
authorizeUrl.searchParams.set("response_type", "code");
authorizeUrl.searchParams.set("client_id", clientId);
authorizeUrl.searchParams.set("scope", SCOPES.join(" "));
authorizeUrl.searchParams.set("redirect_uri", REDIRECT_URI);
authorizeUrl.searchParams.set("state", state);
authorizeUrl.searchParams.set("show_dialog", "true");

function openBrowser(url) {
  const command =
    process.platform === "darwin"
      ? `open "${url}"`
      : process.platform === "win32"
        ? `start "" "${url}"`
        : `xdg-open "${url}"`;

  exec(command, (error) => {
    if (error) {
      console.log(`Could not open a browser. Open this URL manually:\n${url}`);
    }
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", REDIRECT_URI);
  if (url.pathname !== "/callback") {
    res.writeHead(404).end();
    return;
  }

  const sendPage = (status, title, message) => {
    res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      `<!doctype html><html><body style="font-family: system-ui; padding: 2rem;">` +
        `<h1>${title}</h1><p>${message}</p></body></html>`
    );
  };

  const shutdown = () => {
    server.close(() => process.exit(0));
    server.closeAllConnections?.();
  };

  const error = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");

  if (error) {
    sendPage(400, "Spotify authorization failed", `Error: ${error}`);
    shutdown();
    return;
  }

  if (!code || returnedState !== state) {
    sendPage(
      400,
      "Invalid callback",
      "Missing code or state mismatch. Please run the script again."
    );
    shutdown();
    return;
  }

  try {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenResponse = await fetch(
      "https://accounts.spotify.com/api/token",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basic}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: REDIRECT_URI,
        }),
      }
    );
    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.refresh_token) {
      sendPage(
        500,
        "Token exchange failed",
        `Spotify responded with: ${JSON.stringify(tokenData)}`
      );
      shutdown();
      return;
    }

    sendPage(
      200,
      "Spotify connected",
      "You can close this tab and return to the terminal."
    );

    console.log("\nSpotify connected.\n");
    console.log("Add this line to .env.local (and your Vercel env vars):\n");
    console.log(`SPOTIFY_REFRESH_TOKEN=${tokenData.refresh_token}\n`);
    shutdown();
  } catch (err) {
    sendPage(500, "Unexpected error", String(err));
    shutdown();
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Listening on ${REDIRECT_URI}`);
  console.log("Opening the Spotify authorization page...");
  openBrowser(authorizeUrl.toString());
});
