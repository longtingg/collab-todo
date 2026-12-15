export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const db = env.D1;                     // D1 binding defined in wrangler.toml

    // Simple CORS for the front‑end
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    // ---------- GET: return all todos ----------
    if (request.method === "GET") {
      const { results } = await db.prepare(
        "SELECT id, text FROM todos ORDER BY id DESC"
      ).all();
      return new Response(JSON.stringify(results), {
        status: 200,
        headers: { "Content-Type": "application/json", ...cors },
      });
    }

    // ---------- POST: add a new todo ----------
    if (request.method === "POST") {
      const { text } = await request.json();
      if (!text) return new Response("Missing text", { status: 400 });
      await db.prepare("INSERT INTO todos (text) VALUES (?)").bind(text).run();
      return new Response("Created", { status: 201, headers: cors });
    }

    return new Response("Not found", { status: 404, headers: cors });
  },
};
