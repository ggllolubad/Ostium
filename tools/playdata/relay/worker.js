// Ostium play-data relay (2026-12-08). The game POSTs one finished record (a descent or a session, see
// scripts/telemetry.gd) to this Cloudflare Worker, which checks it and files it in the private GitHub repo
// ggllolubad/ostium-playdata as <kind>s/<yyyy-mm>/<player>_<id>.json. The GitHub key lives only here, as the
// Worker secret GITHUB_TOKEN, so nothing secret ships inside the game. Setup: README.md beside this file.
//
// Answers: 201 filed, 409 already filed, 400 never acceptable (the game drops it), 413 too big, 502 GitHub failed
// (the game keeps it and tries again later).

const REPO = "ggllolubad/ostium-playdata";
const MAX_BYTES = 300 * 1024;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function reply(status, text) {
  return new Response(text, { status, headers: { ...CORS, "Content-Type": "text/plain" } });
}

function b64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (request.method !== "POST") return reply(405, "POST a play-data record");
    const body = await request.text();
    if (body.length > MAX_BYTES) return reply(413, "too big");
    let rec;
    try {
      rec = JSON.parse(body);
    } catch (e) {
      return reply(400, "not JSON");
    }
    // only records shaped like the game's: a known kind, hex ids, a sane time
    const kind = rec && rec.kind;
    if (kind !== "descent" && kind !== "session") return reply(400, "unknown kind");
    if (!/^[0-9a-f]{12}$/.test(String(rec.id)) || !/^[0-9a-f]{16}$/.test(String(rec.player))) return reply(400, "bad id");
    const when = Number(rec.ended || rec.started);
    if (!Number.isFinite(when) || when < 1764000000 || when > Date.now() / 1000 + 86400 * 2) return reply(400, "bad time");
    const month = new Date(when * 1000).toISOString().slice(0, 7);
    const path = `${kind}s/${month}/${rec.player}_${rec.id}.json`;
    const gh = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ostium-playdata-relay",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: `${kind} ${rec.id}`, content: b64(JSON.stringify(rec, null, 1)) }),
    });
    if (gh.status === 201 || gh.status === 200) return reply(201, "filed");
    if (gh.status === 422) return reply(409, "already filed");
    return reply(502, `github ${gh.status}`);
  },
};
